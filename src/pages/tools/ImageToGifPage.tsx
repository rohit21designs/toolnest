import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function ImageToGifPage() {
  const tool = getToolByPath('/tools/image-to-gif')!;
  return <ImageFormatConverter tool={tool} kind="image-to-gif" />;
}
