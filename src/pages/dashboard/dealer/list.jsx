import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DealerListView } from 'src/sections/dealer/view/dealer-list-view';
// ----------------------------------------------------------------------

const metadata = { title: `Dealer list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DealerListView />
    </>
  );
}
