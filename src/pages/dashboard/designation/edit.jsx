import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DesignationEditView } from 'src/sections/designation/view';
// ----------------------------------------------------------------------

const metadata = { title: `Designation Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DesignationEditView />
    </>
  );
}
