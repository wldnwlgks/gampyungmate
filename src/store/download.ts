import { toast } from '../lib/ui';

// 브라우저에 파일로 저장한다(서버로 보내지 않음).
export async function saveFile(name: string, data: BlobPart): Promise<boolean> {
  try {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.parentNode?.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('저장했습니다');
    return true;
  } catch {
    toast('저장하지 못했습니다');
    return false;
  }
}
