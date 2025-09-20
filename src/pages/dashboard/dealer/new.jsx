import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DealerCreateView } from 'src/sections/dealer/view/dealer-create-view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new Dealer | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DealerCreateView />
    </>
  );
}
