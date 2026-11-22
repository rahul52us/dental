'use client';

import React, { useEffect, useRef } from 'react';
import {
  Box,
  Flex,
  Text,
  Icon,
  useColorModeValue,
  useColorMode,
} from '@chakra-ui/react';
import { useRouter, usePathname } from 'next/navigation';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { FaChartPie, FaUsers } from 'react-icons/fa';
import { FiGrid } from 'react-icons/fi';
import stores from '../../../store/stores';
import AppointmentIcon from '../SidebarLayout/component/AppointmentIcon';
import WaitingRoomIcon from '../SidebarLayout/component/WaitingRoomIcon';

export interface MobileBottomNavProps {
  onItemClick?: (item: any) => void;
  openMobileSideDrawer?: boolean;
  setOpenMobileSideDrawer?: (status: boolean) => void;
}

interface NavItemConfig {
  id: number;
  name: string;
  labelKey: string;
  defaultLabel: string;
  shortLabel: string;
  url?: string;
  isMore?: boolean;
  icon: (props: { color: string; isActive: boolean }) => React.ReactNode;
}

const navItems: NavItemConfig[] = [
  {
    id: 1,
    name: 'Dashboard',
    labelKey: 'sidebar.Dashboard',
    defaultLabel: 'Dashboard',
    shortLabel: 'Dashboard',
    url: '/dashboard',
    icon: ({ color }) => <Icon as={FaChartPie} boxSize="19px" color={color} />,
  },
  {
    id: 21,
    name: 'Patients',
    labelKey: 'sidebar.Patients',
    defaultLabel: 'Patients',
    shortLabel: 'Patients',
    url: '/dashboard/patients',
    icon: ({ color }) => <Icon as={FaUsers} boxSize="19px" color={color} />,
  },
  {
    id: 15,
    name: 'Book Appointment',
    labelKey: 'sidebar.Book Appointment',
    defaultLabel: 'Book Appointment',
    shortLabel: 'Book',
    url: '/dashboard/appointments/book',
    icon: ({ color }) => <AppointmentIcon width="19px" height="19px" color={color} />,
  },
  {
    id: 16,
    name: 'Waiting Room',
    labelKey: 'sidebar.Waiting Room',
    defaultLabel: 'Waiting Room',
    shortLabel: 'Waiting',
    url: '/dashboard/appointments/waiting-room',
    icon: ({ color }) => <WaitingRoomIcon width="19px" height="19px" color={color} />,
  },
  {
    id: 9999,
    name: 'More',
    labelKey: 'sidebar.More',
    defaultLabel: 'More',
    shortLabel: 'More',
    isMore: true,
    icon: ({ color }) => <Icon as={FiGrid} boxSize="19px" color={color} />,
  },
];

const MobileBottomNav: React.FC<MobileBottomNavProps> = observer(
  ({ onItemClick }) => {
    const {
      layout: { openMobileSideDrawer, setOpenMobileSideDrawer },
      themeStore: { themeConfig },
    } = stores;
    const router = useRouter();
    const pathname = usePathname();
    const { colorMode } = useColorMode();
    const { t } = useTranslation();

    const bgColor = useColorModeValue(
      'rgba(255, 255, 255, 0.96)',
      'rgba(15, 23, 42, 0.96)'
    );
    const borderColor = useColorModeValue(
      'rgba(226, 232, 240, 0.85)',
      'rgba(51, 65, 85, 0.6)'
    );
    const inactiveColor = useColorModeValue('#94A3B8', '#64748B');
    const inactiveTextColor = useColorModeValue('#64748B', '#94A3B8');

    const activeColor = useColorModeValue(
      themeConfig.colors.custom.light.primary || '#0D9488',
      themeConfig.colors.custom.light.primary || '#2DD4BF'
    );
    const activeTextColor = activeColor;
    const activeBgPill = useColorModeValue(
      `linear-gradient(135deg, ${activeColor}24 0%, ${activeColor}12 100%)`,
      `${activeColor}2E`
    );

    // Normalize path by removing search params, hashes, and trailing slashes
    const normalizePath = (p?: string | null): string => {
      if (!p) return '';
      const clean = p.split('?')[0].split('#')[0].replace(/\/+$/, '');
      return clean || '/';
    };

    // Close the drawer ONLY when the page route actually changes
    const lastPathnameRef = useRef(pathname);
    useEffect(() => {
      if (lastPathnameRef.current !== pathname) {
        lastPathnameRef.current = pathname;
        if (openMobileSideDrawer) {
          setOpenMobileSideDrawer(false);
        }
      }
    }, [pathname, openMobileSideDrawer, setOpenMobileSideDrawer]);

    const isItemActive = (item: NavItemConfig): boolean => {
      const currentPath = normalizePath(pathname);

      if (item.isMore) {
        if (openMobileSideDrawer) return true;
        if (!currentPath) return false;

        const isDashboard = currentPath === '/dashboard';
        const isPatients =
          currentPath === '/dashboard/patients' ||
          currentPath.startsWith('/dashboard/patients/');
        const isBook =
          currentPath === '/dashboard/appointments/book' ||
          currentPath.startsWith('/dashboard/appointments/book/');
        const isWaitingRoom =
          currentPath === '/dashboard/appointments/waiting-room' ||
          currentPath.startsWith('/dashboard/appointments/waiting-room/');

        // If currently on any of the main 4 tabs, "More" must NEVER be active
        if (isDashboard || isPatients || isBook || isWaitingRoom) {
          return false;
        }

        // Active only when visiting secondary sub-modules (e.g. /dashboard/doctors, /dashboard/lab, etc.)
        return currentPath.startsWith('/dashboard');
      }

      if (!currentPath || !item.url) return false;

      const targetPath = normalizePath(item.url);

      if (targetPath === '/dashboard') {
        return currentPath === '/dashboard';
      }

      return (
        currentPath === targetPath ||
        currentPath.startsWith(targetPath + '/')
      );
    };

    const handleClick = (item: NavItemConfig) => {
      if (item.isMore) {
        setOpenMobileSideDrawer(!openMobileSideDrawer);
        return;
      }

      if (openMobileSideDrawer) {
        setOpenMobileSideDrawer(false);
      }

      localStorage.setItem('activeSidebarItemId', item.id.toString());
      localStorage.setItem('activeComponentName', item.id.toString());
      stores.themeStore.applyActiveModuleTheme(item.name);
      onItemClick?.(item);

      if (item.url) {
        const currentPath = normalizePath(pathname);
        const targetPath = normalizePath(item.url);
        if (currentPath !== targetPath) {
          router.push(item.url);
        }
      }
    };

    return (
      <Box
        as="nav"
        role="navigation"
        aria-label="Mobile Bottom Navigation"
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        width="100%"
        minH="72px"
        height="calc(72px + env(safe-area-inset-bottom, 8px))"
        paddingBottom="env(safe-area-inset-bottom, 8px)"
        bg={bgColor}
        backdropFilter="blur(20px)"
        borderTop="1px solid"
        borderTopColor={borderColor}
        borderTopRadius="20px"
        boxShadow="0 -10px 32px rgba(15, 23, 42, 0.10)"
        zIndex={100}
        display={{ base: 'flex', lg: 'none' }}
        alignItems="center"
        justifyContent="space-around"
        px={{ base: 1.5, sm: 3 }}
        userSelect="none"
        style={{
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {navItems.map((item) => {
          const active = isItemActive(item);
          const itemColor = active ? activeColor : inactiveColor;
          const displayLabel = item.shortLabel;

          return (
            <Flex
              as="button"
              key={item.id}
              flex={1}
              height="100%"
              minH="56px"
              direction="column"
              align="center"
              justify="center"
              py={1.5}
              px={1}
              gap={0}
              bg="transparent"
              border="none"
              outline="none"
              cursor="pointer"
              aria-current={active ? 'page' : undefined}
              aria-expanded={item.isMore ? openMobileSideDrawer : undefined}
              aria-label={t(item.labelKey, item.defaultLabel)}
              onClick={() => handleClick(item)}
              transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
              _active={{ transform: 'scale(0.96)' }}
              _focusVisible={{ boxShadow: '0 0 0 2px #0D9488', borderRadius: '14px' }}
              minW={0}
            >
              {/* Active Squircle / Pill */}
              <Flex
                align="center"
                justify="center"
                w="48px"
                h="32px"
                borderRadius="13px"
                bg={active ? activeBgPill : 'transparent'}
                boxShadow={
                  active ? `0 3px 10px ${activeColor}40` : 'none'
                }
                transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
                transform={active ? 'scale(1.05)' : 'scale(1)'}
                mb="3px"
                flexShrink={0}
              >
                <Box
                  transition="transform 0.2s ease"
                  transform={active ? 'translateY(-1px)' : 'none'}
                  sx={{ "& svg": { width: "21px", height: "21px" } }}
                >
                  {item.icon({ color: itemColor, isActive: active })}
                </Box>
              </Flex>

              {/* Tab Label (No Truncation) */}
              <Text
                fontSize={{ base: '10px', sm: '11px' }}
                fontWeight={active ? 800 : 600}
                color={active ? activeTextColor : inactiveTextColor}
                textAlign="center"
                lineHeight="1.2"
                whiteSpace="nowrap"
                noOfLines={1}
                letterSpacing="-0.1px"
                px="2px"
                maxW="100%"
              >
                {displayLabel}
              </Text>

              {/* Glowing Bottom Indicator Pill */}
              <Box
                w={active ? '18px' : '0px'}
                h="3px"
                borderRadius="full"
                bg={activeColor}
                mt="3px"
                transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
                opacity={active ? 1 : 0}
              />
            </Flex>
          );
        })}
      </Box>
    );
  }
);

export default MobileBottomNav;
