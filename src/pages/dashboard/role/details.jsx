import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

// import { RoleDetailsView } from 'src/sections/role/view';
import { RoleDetailsView } from 'src/sections/role/view/role-details-view';
// ----------------------------------------------------------------------

const metadata = { title: `Role Details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <RoleDetailsView />
    </>
  );
}
