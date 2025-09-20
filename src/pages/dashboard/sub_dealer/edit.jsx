import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { SubDealerEditView } from 'src/sections//sub_dealer/view';
// ----------------------------------------------------------------------

const metadata = { title: `Sub Dealer Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SubDealerEditView />
    </>
  );
}
