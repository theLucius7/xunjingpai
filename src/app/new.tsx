import * as ImagePicker from 'expo-image-picker';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';

import { AnalyzingStep } from '@/components/AnalyzingStep';
import { FailedStep } from '@/components/FailedStep';
import type { HazardDraft } from '@/components/HazardForm';
import { PickStep } from '@/components/PickStep';
import { ReviewStep } from '@/components/ReviewStep';
import { WELLS } from '@/constants/wells';
import { analyzePhoto } from '@/services/ai';
import { compressPhoto, savePhoto, type Photo } from '@/services/image';
import { useRecords } from '@/store/records';

// 只要照片，不要视频。先拿原图，压缩统一放在 compressPhoto 里做
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

const EMPTY_DRAFT: HazardDraft = { category: null, level: null, evidence: '', suggestion: '' };

// 新建巡检：选井号拍照 → AI 分析 → 人工核对 → 保存。
// 这个文件只管流程和数据，每一步的界面在 components 里各有一个组件
export default function NewScreen() {
  const addRecord = useRecords((state) => state.addRecord);

  const [step, setStep] = useState<'pick' | 'analyzing' | 'failed' | 'review'>('pick');
  const [busy, setBusy] = useState(false); // 正在处理照片或保存，这时按钮不响应，避免连点
  const [wellId, setWellId] = useState(WELLS[0]);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [aiAssisted, setAiAssisted] = useState(false);
  const [notice, setNotice] = useState('');

  const request = useRef<AbortController | null>(null); // 正在进行的 AI 请求，取消时要用到

  // 离开页面时，把还没完成的请求也取消掉
  useEffect(() => {
    return () => request.current?.abort();
  }, []);

  // 拿到照片并压缩，然后开始分析。拍照和选图只有打开方式不同，后面都一样
  async function getPhoto(open: () => Promise<ImagePicker.ImagePickerResult>) {
    setBusy(true);
    try {
      const result = await open();
      if (!result.canceled) {
        const compressed = await compressPhoto(result.assets[0]);
        setPhoto(compressed);
        analyze(compressed);
      }
    } catch {
      Alert.alert('照片没有处理成功', '请重新拍一张，或者换一张照片。');
    } finally {
      setBusy(false);
    }
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted) {
      await getPhoto(() => ImagePicker.launchCameraAsync(PICKER_OPTIONS));
    } else {
      Alert.alert('没有相机权限', '请在系统设置里允许使用相机，或者从相册选一张照片。', [
        { text: '知道了', style: 'cancel' },
        { text: '去设置', onPress: () => Linking.openSettings() },
      ]);
    }
  }

  // 系统的相册选择器只会交出用户选中的那一张，不需要申请相册权限
  function pickFromAlbum() {
    return getPhoto(() => ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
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
        fillByHand(`AI 没有发现明显隐患：${result.evidence} 如果确实有问题，可以自己填写。`);
      }
    } catch (e) {
      if (controller.signal.aborted) return; // 是用户自己取消的，不算失败
      setError(e instanceof Error ? e.message : String(e));
      setStep('failed');
    }
  }

  // 改成手动填写：清空表单，照片保留
  function fillByHand(reason: string) {
    setDraft(EMPTY_DRAFT);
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
      Alert.alert('还没有填完', '请选好隐患类别和风险等级，并填写判断依据和整改建议。');
      return;
    }

    setBusy(true); // 保存成功后页面就关了，不用再改回来
    try {
      const photoUri = savePhoto(photo.uri);
      addRecord({ wellId, photoUri, category, level, evidence, suggestion, aiAssisted });
      router.dismissTo('/'); // 回到记录列表，新记录排在最前面
    } catch {
      setBusy(false);
      Alert.alert('保存失败', '照片没有存进手机，请检查存储空间后再试。');
    }
  }

  function renderStep() {
    if (step === 'pick' || !photo) {
      return (
        <PickStep
          wellId={wellId}
          busy={busy}
          onChangeWell={setWellId}
          onTakePhoto={takePhoto}
          onPickFromAlbum={pickFromAlbum}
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
          error={error}
          onRetry={() => analyze(photo)}
          onFillByHand={() => fillByHand('没有使用 AI，请手动填写。')}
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
      <Stack.Screen options={{ title: step === 'review' ? '核对隐患信息' : '新建巡检' }} />
      {renderStep()}
    </>
  );
}
