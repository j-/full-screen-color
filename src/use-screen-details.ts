import { useEffect, useMemo, useState } from "react";

export type ScreenDetailed = Screen & {
  availLeft: number;
  availTop: number;
  left: number;
  top: number;
  isInternal: boolean;
  isPrimary: boolean;
  isExtended: boolean;
  devicePixelRatio: number;
  label: string;
};

export type ScreenDetails = {
  screens: ScreenDetailed[];
  currentScreen: ScreenDetailed;
};

declare global {
  interface Window {
    getScreenDetails?: () => Promise<ScreenDetails>;
  }

  interface FullscreenOptions {
    screen?: ScreenDetailed;
  }
}

export const usePermissionStatus = ({ name }: PermissionDescriptor) => {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus | null>(null);

  useEffect(() => {
    navigator.permissions
      .query({ name })
      .then(setPermissionStatus);
  }, [name]);

  return permissionStatus;
};

export const usePermissionState = ({ name }: PermissionDescriptor) => {
  const permissionStatus = usePermissionStatus({ name });
  const [permissionState, setPermissionState] = useState<PermissionState | null>(
    () => permissionStatus?.state ?? null,
  );

  useEffect(() => {
    if (!permissionStatus) return;

    const update = () => setPermissionState(() => permissionStatus.state);
    update();
    
    permissionStatus.addEventListener('change', update);
    return () => {
      permissionStatus.removeEventListener('change', update);
    };
  }, [permissionStatus]);

  return permissionState;
};

export const useScreenDetails = () => {
  const [lastDetails, setLastDetails] = useState<ScreenDetails | null>(null);
  
  const permissionState = usePermissionState({
    name: 'window-management' as PermissionName,
  });

  const getScreenDetails = useMemo(() => {
    if (typeof window.getScreenDetails !== 'function') {
      return null;
    }

    const getScreenDetails = window.getScreenDetails.bind(window);

    return async () => {
      const details = await getScreenDetails();
      setLastDetails(details);
      return details;
    };
  }, []);

  useEffect(() => {
    if (lastDetails == null && permissionState === 'granted') {
      getScreenDetails?.();
    }
  }, [lastDetails, permissionState, getScreenDetails]);

  return {
    permissionState,
    getScreenDetails,
    lastDetails,
  };
};
