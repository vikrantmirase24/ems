import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

// import { RoleCreateView } from 'src/sections/role/view';
// import { RoleCreateView } from 'src/sections/role/view';
import { RoleCreateView } from 'src/sections/role/view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new role | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <RoleCreateView />
    </>
  );
}
