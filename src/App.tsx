import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRef, useState, useTransition, type FC } from 'react';
import useEyeDropper from 'use-eye-dropper';
import { FullscreenSplitButton } from './FullscreenSplitButton';

export const App: FC = () => {
  const fullscreenTargetRef = useRef<HTMLDivElement>(null);
  const [chosenColor, setChosenColor] = useState('#09c');
  const { open, isSupported } = useEyeDropper();
  const [isPickingColor, startPickingColor] = useTransition();

  return (
    <Stack maxWidth="60ch" mx="auto" p={4} gap={4}>
      <Paper sx={{
        p: 2,
      }}>
        <Stack direction="row" gap={2}>
          <Box
            ref={fullscreenTargetRef}
            sx={{
              width: (theme) => theme.spacing(3),
              aspectRatio: '1 / 1',
              backgroundColor: chosenColor,
            }}
          />
        
          <Typography>{chosenColor}</Typography>
        </Stack>
      </Paper>

      <Button
        variant="outlined"
        disabled={!isSupported || isPickingColor}
        onClick={async () => {
          startPickingColor(async () => {
            const result = await open();
            setChosenColor(result.sRGBHex);
          });
        }}
      >
        Pick color
      </Button>

      <FullscreenSplitButton
        fullscreenTargetRef={fullscreenTargetRef}
      />
    </Stack>
  );
};
