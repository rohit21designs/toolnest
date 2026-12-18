import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function ImageToJpgPage() {
  const tool = getToolByPath('/tools/image-to-jpg')!;
  return <ImageFormatConverter tool={tool} kind="image-to-jpg" />;
}
