import * as ImagePicker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';

import { AnalyzingStep } from '@/components/AnalyzingStep';
import { FailedStep } from '@/components/FailedStep';
import type { HazardDraft } from '@/components/HazardForm';
import { PickStep } from '@/components/PickStep';
import { ReviewStep } from '@/components/ReviewStep';
import { CHECK_ITEMS } from '@/constants/check-items';
import type { Category } from '@/constants/hazards';
import { WELLS } from '@/constants/wells';
import { analyzePhoto, ApiKeyError } from '@/services/ai';
import { compressPhoto, deletePhoto, loadPhoto, savePhoto, type Photo } from '@/services/image';
import { useRecords, type CheckRef } from '@/store/records';

// 只要照片，不要视频。先拿原图，压缩统一放在 compressPhoto 里做
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

const EMPTY_DRAFT: HazardDraft = { category: null, level: null, evidence: '', suggestion: '' };

// 从哪里进来，带的参数不一样：
// 直接拍照上报，什么都不带；从逐项检查进来，带井号、哪一次检查、哪一项异常；从待分析进来，带照片的编号
type Params = { wellId?: string; checkId?: string; item?: Category; queuedId?: string };

// 上报隐患：选井号拍照 → AI 分析 → 人工核对 → 保存。
// 这个文件只管流程和数据，每一步的界面在 components 里各有一个组件
export default function NewScreen() {
  const params = useLocalSearchParams<Params>();
  const { addRecord, enqueue, dequeue } = useRecords();

  // 从待分析进来的那张照片。只在打开时取一次，因为保存后它就从队列里移走了
  const [queued] = useState(() =>
    useRecords.getState().queue.find((item) => item.id === params.queuedId)
  );
  // 是哪一次检查、哪一项异常。随手拍的没有
  const from: CheckRef | undefined =
    params.checkId && params.item
      ? { checkId: params.checkId, item: params.item }
      : queued?.from;

  const [step, setStep] = useState<'pick' | 'analyzing' | 'failed' | 'review'>('pick');
  // 正在处理照片或保存，这时按钮不响应，避免连点。从待分析进来要先读照片，所以一开始就是 true
  const [busy, setBusy] = useState(queued !== undefined);
  const [wellId, setWellId] = useState(params.wellId ?? queued?.wellId ?? WELLS[0]);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState<unknown>(null); // 分析失败的原因
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [aiAssisted, setAiAssisted] = useState(false);
  const [notice, setNotice] = useState('');

  const request = useRef<AbortController | null>(null); // 正在进行的 AI 请求，取消时要用到

  useEffect(() => {
    if (queued) continueQueued(queued.photoUri);
    return () => request.current?.abort(); // 离开页面时，把还没完成的请求也取消掉
  }, []);

  // 从待分析进来：把存好的照片读出来，直接开始分析
  async function continueQueued(name: string) {
    try {
      const saved = await loadPhoto(name);
      setPhoto(saved);
      analyze(saved);
    } catch {
      Alert.alert('照片读不出来', '请重新拍一张。', [{ text: '知道了' }]);
    } finally {
      setBusy(false);
    }
  }

  // 拍照或者从相册选图，压缩之后开始分析
  async function getPhoto(fromCamera: boolean) {
    setBusy(true);
    try {
      if (fromCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('没有相机权限', '请在系统设置里允许使用相机，或者从相册选一张照片。', [
            { text: '知道了', style: 'cancel' },
            { text: '去设置', onPress: () => Linking.openSettings() },
          ]);
          return;
        }
      }

      // 相册用的是系统自带的选择器，只会交出用户选中的那一张，不用申请权限
      const result = fromCamera
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
      if (result.canceled) return;

      const compressed = await compressPhoto(result.assets[0].uri);
      setPhoto(compressed);
      analyze(compressed);
    } catch {
      Alert.alert('照片没有处理成功', '请重新拍一张，或者换一张照片。', [{ text: '知道了' }]);
    } finally {
      setBusy(false); // 不管成功、取消还是出错，都会执行到这里
    }
  }

  async function analyze(target: Photo) {
    const controller = new AbortController();
    request.current = controller;
    setStep('analyzing');
    try {
      const result = await analyzePhoto(target.base64, controller.signal);
      if (result.hasHazard) {
        const { category, level, evidence, suggestion } = result;
        setDraft({ category, level, evidence, suggestion });
        setAiAssisted(true);
        setNotice('AI 辅助判断，保存前请人工核对');
        setStep('review');
      } else {
        fillByHand(`AI 没有发现明显隐患。${result.evidence}\n如果确实有问题，可以自己填写。`);
      }
    } catch (e) {
      if (controller.signal.aborted) return; // 是用户自己取消的，不算失败
      setError(e);
      setStep('failed');
    }
  }

  // 改成手动填写：清空表单，照片保留。逐项检查发现的，类别先填上那一项
  function fillByHand(reason: string) {
    setDraft({ ...EMPTY_DRAFT, category: from?.item ?? null });
    setAiAssisted(false);
    setNotice(reason);
    setStep('review');
  }

  function cancelAnalysis() {
    request.current?.abort();
    fillByHand('已取消 AI 分析，可以手动填写，也可以重新分析。');
  }

  function save() {
    const { category, level } = draft;
    const evidence = draft.evidence.trim();
    const suggestion = draft.suggestion.trim();
    if (!photo || !category || !level || !evidence || !suggestion) {
      Alert.alert('还没有填完', '请选好隐患类别和风险等级，并填写判断依据和整改建议。', [
        { text: '知道了' },
      ]);
      return;
    }

    setBusy(true); // 保存成功后页面就关了，不用再改回来
    try {
      const photoUri = photo.savedName ?? savePhoto(photo.uri);
      addRecord(
        { wellId, photoUri, category, level, evidence, suggestion, aiAssisted, from },
        queued?.id
      );
      // 从待分析进来，但是又重拍了：原来那张用不上了
      if (queued && queued.photoUri !== photoUri) deletePhoto(queued.photoUri);

      if (params.checkId) router.back(); // 回到检查结果，接着上报下一项异常
      else router.dismissTo('/hazards'); // 回到隐患列表，新记录排在最前面
    } catch {
      showSaveError();
    }
  }

  // 现在分析不了：照片存进手机、排进队列，联网后到“待分析”里继续
  function saveForLater() {
    if (!photo) return;
    setBusy(true);
    try {
      // 有 savedName 说明它本来就在队列里，不用再存一遍
      if (!photo.savedName) {
        enqueue({ wellId, photoUri: savePhoto(photo.uri), from });
        // 从待分析进来，但是又重拍了：用新的这张换掉原来那张
        if (queued) {
          dequeue(queued.id);
          deletePhoto(queued.photoUri);
        }
      }
      router.dismissTo('/queue');
    } catch {
      showSaveError();
    }
  }

  function showSaveError() {
    setBusy(false);
    Alert.alert('保存失败', '照片没有存进手机，请检查存储空间后再试。', [{ text: '知道了' }]);
  }

  function renderStep() {
    if (step === 'pick' || !photo) {
      return (
        <PickStep
          wellId={wellId}
          abnormalItem={CHECK_ITEMS.find(({ category }) => category === from?.item)?.title}
          busy={busy}
          onChangeWell={setWellId}
          onTakePhoto={() => getPhoto(true)}
          onPickFromAlbum={() => getPhoto(false)}
        />
      );
    }
    if (step === 'analyzing') {
      return <AnalyzingStep photoUri={photo.uri} wellId={wellId} onCancel={cancelAnalysis} />;
    }
    if (step === 'failed') {
      return (
        <FailedStep
          photoUri={photo.uri}
          wellId={wellId}
          error={error instanceof Error ? error.message : String(error)}
          busy={busy}
          onOpenSettings={
            error instanceof ApiKeyError ? () => router.navigate('/settings') : undefined
          }
          onRetry={() => analyze(photo)}
          onSaveForLater={saveForLater}
          onFillByHand={() => fillByHand('AI 没有给出结果，请手动填写。')}
        />
      );
    }
    return (
      <ReviewStep
        photoUri={photo.uri}
        wellId={wellId}
        notice={notice}
        draft={draft}
        busy={busy}
        onChangeDraft={setDraft}
        onRetake={() => setStep('pick')}
        onAnalyze={() => analyze(photo)}
        onSave={save}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: step === 'review' ? '核对隐患信息' : '上报隐患' }} />
      {renderStep()}
    </>
  );
}
