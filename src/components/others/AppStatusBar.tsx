import { Platform, StatusBar, StatusBarProps, View } from 'react-native';
import React, { memo } from 'react';
import { Colors, moderateScale } from '@utils/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AppStatusBar: React.FC<StatusBarProps> = props => {
  const { backgroundColor } = props;

  return (
    <View style={{ backgroundColor: backgroundColor || Colors.light.PRIMARY_COLOR, height: 0, width: '100%' }}>
      <StatusBar
        {...props}
        translucent
        backgroundColor={backgroundColor || Colors.dark.PRIMARY_COLOR}
        barStyle={'light-content'}
      />
    </View>
  );
};

export default memo(AppStatusBar);
