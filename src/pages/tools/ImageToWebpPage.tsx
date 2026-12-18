import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function ImageToWebpPage() {
  const tool = getToolByPath('/tools/image-to-webp')!;
  return <ImageFormatConverter tool={tool} kind="image-to-webp" />;
}
