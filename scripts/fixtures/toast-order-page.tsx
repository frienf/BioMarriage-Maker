import { OrderPanel } from '@/components/order-panel';

export default function Fixture() {
  return <main className="shell band"><OrderPanel token="fixture" initial={{ status: 'paid', pdfStatus: 'ready', orderNumber: 'TEST', downloadsUsed: 0, downloadLimit: 3, editsUsed: 0, editLimit: 2, expiresAt: null, deleted: false }} /></main>;
}
