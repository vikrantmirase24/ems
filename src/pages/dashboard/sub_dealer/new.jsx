import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { SubDealerCreateView } from 'src/sections/sub_dealer/view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new Sub Dealer | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SubDealerCreateView />
    </>
  );
}
