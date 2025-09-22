import * as React from 'react';
import Rating from '@mui/material/Rating';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';

const defaultLabels: { [index: string]: string } = {
  0.5: 'Useless',
  1: 'Useless+',
  1.5: 'Poor',
  2: 'Poor+',
  2.5: 'Ok',
  3: 'Ok+',
  3.5: 'Good',
  4: 'Good+',
  4.5: 'Excellent',
  5: 'Excellent+',
};

interface RateProps {
  value?: number | null;
  onChange?: (value: number | null) => void;
  readOnly?: boolean;
  showLabel?: boolean;
  labels?: { [index: string]: string };
  precision?: number;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

function getLabelText(value: number, labels: { [index: string]: string }) {
  return `${value} Star${value !== 1 ? 's' : ''}, ${labels[value]}`;
}

export default function Rate({ 
  value: propValue,
  onChange,
  readOnly = false,
  showLabel = true,
  labels = defaultLabels,
  precision = 0.5,
  size = 'medium',
  className
}: RateProps) {
  const [internalValue, setInternalValue] = React.useState<number | null>(propValue || 2);
  const [hover, setHover] = React.useState(-1);

  const value = propValue !== undefined ? propValue : internalValue;

  const handleChange = (_event: React.SyntheticEvent, newValue: number | null) => {
    if (onChange) {
      onChange(newValue);
    } else {
      setInternalValue(newValue);
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }} className={className}>
      <Rating
        name="rating"
        value={value}
        precision={precision}
        size={size}
        readOnly={readOnly}
        getLabelText={(value) => getLabelText(value, labels)}
        onChange={handleChange}
        onChangeActive={(_event, newHover) => {
          setHover(newHover);
        }}
        emptyIcon={<StarIcon style={{ opacity: 0.55 }} fontSize="inherit" />}
      />
      {showLabel && value !== null && (
        <Box sx={{ ml: 2 }}>{labels[hover !== -1 ? hover : value]}</Box>
      )}
    </Box>
  );
}