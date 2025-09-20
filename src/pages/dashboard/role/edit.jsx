import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { RoleEditView } from 'src/sections/role/view/role-edit-view';
// ----------------------------------------------------------------------

const metadata = { title: `Edit role | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <RoleEditView />
    </>
  );
}
