import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DealerEditView } from 'src/sections/dealer/view/dealer-edit-view';
// ----------------------------------------------------------------------

const metadata = { title: `Dealer Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DealerEditView />
    </>
  );
}
