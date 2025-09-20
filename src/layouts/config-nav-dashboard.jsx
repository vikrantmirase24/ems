import { paths } from 'src/routes/paths';
import { CONFIG } from 'src/config-global';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;

const ICONS = {
  user: icon('ic-user'),
  calendar: icon('ic-calendar'),
  menuItem: icon('ic-menu-item'),
  dashboard: icon('ic-dashboard'),
};

// ----------------------------------------------------------------------

export const navData = [
  {
    subheader: 'Dashboard',
    items: [
      {
        title: 'Dashboard',
        path: paths.dashboard.root,
        icon: ICONS.dashboard,
        roles: ['admin', 'other'], // Accessible to admin and other roles
      },
    ],
  },
  {
    subheader: 'Management',
    items: [
      {
        title: 'System Setup',
        path: paths.dashboard.root,
        icon: ICONS.user,
        roles: ['other'], // Only accessible to non-admin roles
        children: [
          { title: 'Menu', path: paths.dashboard.menu, roles: ['other'] },
          { title: 'Role', path: paths.dashboard.role, roles: ['other'] },
          { title: 'Branch', path: paths.dashboard.branch, roles: ['other'] },
          { title: 'Department', path: paths.dashboard.department, roles: ['other'] },
          { title: 'Designation', path: paths.dashboard.designation, roles: ['other'] },
        ],
      },
      {
        title: 'Employee Management',
        path: paths.dashboard.root,
        icon: ICONS.user,
        roles: ['other'],
        children: [
          { title: 'Employee', path: paths.dashboard.employee, roles: ['other'] },
        ],
      },
      {
        title: 'Dealer Management',
        path: paths.dashboard.root,
        icon: ICONS.user,
        roles: ['other'],
        children: [
          { title: 'Dealer', path: paths.dashboard.dealer, roles: ['other'] },
          { title: 'Sub Dealer', path: paths.dashboard.sub_dealer, roles: ['other'] },
        ],
      },
    ],
  },
];