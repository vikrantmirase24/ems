import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { EmployeeEditView } from 'src/sections/employee/view';

// ----------------------------------------------------------------------

const metadata = { title: `Employee Edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <EmployeeEditView />
    </>
  );
}
