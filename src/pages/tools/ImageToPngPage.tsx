import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function ImageToPngPage() {
  const tool = getToolByPath('/tools/image-to-png')!;
  return <ImageFormatConverter tool={tool} kind="image-to-png" />;
}
