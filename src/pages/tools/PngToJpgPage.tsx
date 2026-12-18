import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function PngToJpgPage() {
  const tool = getToolByPath('/tools/png-to-jpg')!;
  return <ImageFormatConverter tool={tool} kind="png-to-jpg" />;
}
