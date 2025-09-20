import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { MenuCreateView } from 'src/sections/menu/view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new menu | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <MenuCreateView />
    </>
  );
}
