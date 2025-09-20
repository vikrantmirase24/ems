import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { MenuEditView } from 'src/sections/menu/view';
// ----------------------------------------------------------------------

const metadata = { title: `Menu Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <MenuEditView />
    </>
  );
}
