import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DepartmentEditView } from 'src/sections/department/view';
// ----------------------------------------------------------------------

const metadata = { title: `Department Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DepartmentEditView />
    </>
  );
}
