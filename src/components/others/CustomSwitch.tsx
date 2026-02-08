import React, {useContext, memo} from 'react';
import SwitchToggle from 'react-native-switch-toggle';
import {Colors, moderateScale} from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';

interface CustomSwitchProps {
  status: boolean;
  onChange: () => void;
}

const CustomSwitch: React.FC<CustomSwitchProps> = ({
  status = false,
  onChange,
}) => {
  const contextValue = useContext(ThemeContext);
  const theme = contextValue?.currentAppTheme!;

  return (
    <SwitchToggle
      switchOn={status}
      onPress={onChange}
      containerStyle={{
        width: moderateScale(60),
        height: moderateScale(30),
        borderRadius: moderateScale(25),
        padding: moderateScale(4),
      }}
      circleStyle={{
        width: moderateScale(25),
        height: moderateScale(25),
        borderRadius: moderateScale(20),
      }}
      backgroundColorOn={Colors[theme].PRIMARY_COLOR}
      backgroundColorOff={Colors[theme].DARK_GREY_COLOR}
      circleColorOff={Colors[theme].WHITE}
      circleColorOn={Colors[theme].WHITE}
    />
  );
};

export default CustomSwitch;
