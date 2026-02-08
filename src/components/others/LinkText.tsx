import {
  Linking,
  Text,
  TextProps,
  TouchableOpacity
} from 'react-native';
import React, {memo, useCallback} from 'react';

interface LinkTextProps extends TextProps {
  label: string;
  link: string;
}

const LinkText: React.FC<LinkTextProps> = (props: LinkTextProps) => {
  const {link, label} = props;

  const onPress = useCallback(async () => {
    link.length > 0 && await Linking.openURL(link);
  }, []);

  return (
    <TouchableOpacity
      activeOpacity={0.65}
      accessibilityRole={'button'}
      accessible={true}
      onPress={onPress}>
      <Text {...props}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default LinkText;
