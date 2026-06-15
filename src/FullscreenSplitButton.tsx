import { useRef, useState, useTransition, type FC, type RefObject } from 'react';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grow from '@mui/material/Grow';
import MenuItem, { type MenuItemProps } from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ListItemText from '@mui/material/ListItemText';
import { useScreenDetails, type ScreenDetailed } from './use-screen-details';

const ScreenOption: FC<MenuItemProps & { screen: ScreenDetailed; screenIndex: number; }> = ({
  screen,
  screenIndex,
  ...props
}) => {
  const labels = [
    screen.isPrimary ? 'Primary' : null,
    screen.isInternal ? 'Internal' : 'External',
    screen.isExtended ? 'Extended' : null,
  ].filter(Boolean).join(', ');
  
  return (
    <MenuItem {...props}>
      <ListItemText
        primary={`${screen.label} (${screen.width}×${screen.height})`}
        secondary={labels}
      />
    </MenuItem>
  );
};

export type FullscreenSplitButtonProps = {
  fullscreenTargetRef: RefObject<HTMLElement | null>;
};

export const FullscreenSplitButton: FC<FullscreenSplitButtonProps> = ({
  fullscreenTargetRef,
}) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [screens, setScreens] = useState<ScreenDetailed[]>([]);
  const [isLoadingScreens, startLoadingScreens] = useTransition();

  const { getScreenDetails } = useScreenDetails();

  const requestFullscreen = async (screen?: ScreenDetailed) => {
    const target = fullscreenTargetRef.current ?? document.documentElement;

    await target.requestFullscreen({
      navigationUI: 'hide',
      ...(screen ? { screen } : {}),
    });
  };

  const handlePrimaryClick = async () => {
    await requestFullscreen();
  };

  const handleChevronClick = async () => {
    setOpen((current) => !current);

    if (!getScreenDetails) {
      console.warn('window.getScreenDetails() is not supported in this browser.');
      return;
    }

    startLoadingScreens(async () => {
      try {
        if (typeof getScreenDetails !== 'function') {
          console.warn('window.getScreenDetails() is not supported in this browser.');
          return;
        }

        const details = await getScreenDetails();
        setScreens([...details.screens]);
      } catch (error) {
        console.error('Could not get screen details:', error);
      }
    });
  };

  const handleScreenClick = async (screen: ScreenDetailed) => {
    setOpen(false);
    await requestFullscreen(screen);
  };

  return (
    <>
      <ButtonGroup
        ref={anchorRef}
        variant="contained"
        fullWidth
      >
        <Button fullWidth onClick={handlePrimaryClick}>
          Go fullscreen
        </Button>

        <Button
          variant="outlined"
          size="small"
          aria-controls={open ? 'fullscreen-screen-menu' : undefined}
          aria-expanded={open ? 'true' : undefined}
          aria-haspopup="menu"
          onClick={handleChevronClick}
          sx={{ flex: 0 }}
        >
          <ArrowDropDownIcon />
        </Button>
      </ButtonGroup>

      <Popper
        open={open}
        anchorEl={anchorRef.current}
        placement="bottom-end"
        transition
        disablePortal
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 4],
            },
          },
        ]}
      >
        {({ TransitionProps }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin: 'right top',
            }}
          >
            <Paper sx={{ minWidth: anchorRef.current?.clientWidth }}>
              <ClickAwayListener onClickAway={() => setOpen(false)}>
                <MenuList id="fullscreen-screen-menu" autoFocusItem>
                  {isLoadingScreens && <MenuItem disabled>Loading screens…</MenuItem>}

                  {!isLoadingScreens && screens.length === 0 && (
                    <MenuItem disabled>No screens available</MenuItem>
                  )}

                  {!isLoadingScreens &&
                    screens.map((screen, index) => (
                      <ScreenOption
                        key={`${screen.left}:${screen.top}:${screen.width}:${screen.height}`}
                        screen={screen}
                        screenIndex={index}
                        onClick={() => handleScreenClick(screen)}
                      />
                    ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  );
};
