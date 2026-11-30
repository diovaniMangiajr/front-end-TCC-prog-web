import {
  ActionIcon,
  AppShell,
  Burger,
  Container,
  Divider,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBook2,
  IconBuilding,
  IconBuildingCommunity,
  IconLayoutDashboard,
  IconMoon,
  IconSchool,
  IconSun,
  IconUser,
  IconUsers,
} from '@tabler/icons-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import classes from './Layout.module.css';

interface NavItemConfig {
  path: string;
  label: string;
  icon: typeof IconLayoutDashboard;
}

const NAV_ITEMS: NavItemConfig[] = [
  { path: '/', label: 'Dashboard', icon: IconLayoutDashboard },
  { path: '/tccs', label: 'TCCs', icon: IconBook2 },
  { path: '/unidades', label: 'Unidades', icon: IconBuilding },
  { path: '/departamentos', label: 'Departamentos', icon: IconBuildingCommunity },
  { path: '/cursos', label: 'Cursos', icon: IconSchool },
  { path: '/alunos', label: 'Alunos', icon: IconUsers },
  { path: '/professores', label: 'Professores', icon: IconUser },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  const match = NAV_ITEMS.find((item) => item.path !== '/' && pathname.startsWith(item.path));
  return match ? match.label : 'Gestão de TCCs';
}

export function Layout() {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] = useDisclosure();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const isDark = computedColorScheme === 'dark';
  const location = useLocation();
  const navigate = useNavigate();

  const toggleColorScheme = () => {
    setColorScheme(isDark ? 'light' : 'dark');
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    closeMobile();
  };

  const pageTitle = getPageTitle(location.pathname);

  return (
    <>
      <a href="#main-content" className="skipLink">
        Pular para o conteúdo principal
      </a>
      <AppShell
        header={{ height: 60 }}
        navbar={{ width: 248, breakpoint: 'sm', collapsed: { mobile: !mobileOpened } }}
        padding={{ base: 'sm', sm: 'lg' }}
      >
        <AppShell.Header className={classes.header}>
          <Group h="100%" px="md" justify="space-between" wrap="nowrap">
            <Group gap="sm" wrap="nowrap">
              <Burger
                opened={mobileOpened}
                onClick={toggleMobile}
                hiddenFrom="sm"
                size="sm"
                aria-label="Abrir menu de navegação"
              />
              <Text size="md" fw={600}>
                {pageTitle}
              </Text>
            </Group>

            <Tooltip label={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}>
              <ActionIcon
                variant="default"
                size="lg"
                onClick={toggleColorScheme}
                aria-label="Alternar tema claro e escuro"
              >
                {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
              </ActionIcon>
            </Tooltip>
          </Group>
        </AppShell.Header>

        <AppShell.Navbar p="sm" className={classes.navbar}>
          <AppShell.Section>
            <div
              className={classes.brandBox}
              role="button"
              tabIndex={0}
              onClick={() => handleNavigate('/')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleNavigate('/');
              }}
            >
              <div className={classes.brandIcon}>
                <IconSchool size={20} />
              </div>
              <div>
                <Text size="sm" fw={700} lh={1.2}>
                  Gestão de TCCs
                </Text>
                <Text size="xs" c="dimmed" lh={1.2}>
                  Sistema Acadêmico
                </Text>
              </div>
            </div>
            <Divider my="sm" />
          </AppShell.Section>

          <AppShell.Section grow component="nav" aria-label="Menu principal">
            <Stack gap={4}>
              <Text size="xs" fw={600} c="dimmed" px="xs" py={4} tt="uppercase" lts={0.5}>
                Navegação
              </Text>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);

                return (
                  <NavLink
                    key={item.path}
                    label={item.label}
                    leftSection={<Icon size={17} stroke={1.8} />}
                    active={isActive}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigate(item.path)}
                    className={classes.navItem}
                  />
                );
              })}
            </Stack>
          </AppShell.Section>
        </AppShell.Navbar>

        <AppShell.Main id="main-content" tabIndex={-1}>
          <Container size="xl" px={0}>
            <Outlet />
          </Container>
        </AppShell.Main>
      </AppShell>
    </>
  );
}
