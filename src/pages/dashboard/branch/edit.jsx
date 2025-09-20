import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

// import { BranchEditView } from 'src/sections/system_setup/branch/view/branch-edit-view';
import { BranchEditView } from 'src/sections/branch/view';
// ----------------------------------------------------------------------
const metadata = { title: `Branch Edit | Dashboard - ${CONFIG.appName}` };
export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>
      <BranchEditView />
    </>
  );
}