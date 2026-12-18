import { ImageFormatConverter } from '../../components/ImageFormatConverter';
import { getToolByPath } from '../../config/tools';

export default function JpgToPngPage() {
  const tool = getToolByPath('/tools/jpg-to-png')!;
  return <ImageFormatConverter tool={tool} kind="jpg-to-png" />;
}
