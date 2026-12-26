import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_SIDE = 1280; // 压缩后长边的像素数

// 处理好的照片：uri 用来显示和保存，base64 用来发给 AI
export type Photo = {
  uri: string;
  base64: string;
  savedName?: string; // 已经存进应用目录的才有，保存记录时不用再复制一份
};

// 压缩照片。手机原图常有好几 MB，直接上传又慢又容易超出接口限制
export async function compressPhoto(uri: string): Promise<Photo> {
  // 按比例缩小到长和宽都不超过 MAX_SIDE，本来就小的不变。
  // 读取时就直接缩小，不会先把整张大图放进内存
  const context = ImageManipulator.manipulate(uri, { maxWidth: MAX_SIDE, maxHeight: MAX_SIDE });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  return { uri: result.uri, base64: result.base64 ?? '' };
}

// 把照片存进应用目录，返回文件名。
// 相机和压缩得到的文件都在缓存目录里，系统空间不够时会清掉，所以保存记录时必须复制一份
export function savePhoto(uri: string) {
  const name = `photo-${Date.now()}.jpg`;
  new File(uri).copySync(new File(Paths.document, name));
  return name;
}

// 读出一张已经存进应用目录的照片，用来继续分析
export async function loadPhoto(name: string): Promise<Photo> {
  const file = new File(Paths.document, name);
  return { uri: file.uri, base64: await file.base64(), savedName: name };
}

// 删除记录时，把它的照片也删掉
export function deletePhoto(name: string) {
  const file = new File(Paths.document, name);
  if (file.exists) file.delete(); // 文件不在时 delete 会报错，所以先判断
}

// 由文件名得到完整路径，用来显示照片。
// 记录里只存文件名，因为应用更新后，应用目录的完整路径可能会变
export function getPhotoUri(name: string) {
  return new File(Paths.document, name).uri;
}
