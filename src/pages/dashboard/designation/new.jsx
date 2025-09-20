import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/config-global';

import { DesignationCreateView } from 'src/sections/designation/view';
// ----------------------------------------------------------------------

const metadata = { title: `Create a new designation | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DesignationCreateView />
    </>
  );
}
