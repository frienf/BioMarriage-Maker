import { Editor } from '@/components/editor/editor';
import { sampleFor } from '@/templates/sample';

export default function Fixture() {
  const biodata = sampleFor('kumkum', 'en');
  return <Editor initialSlug="kumkum" useSample={false} paid={{ token: 'fixture', biodata, templateSlug: 'kumkum', pricePaise: 4900, editsUsed: 0, editLimit: 2 }} />;
}
