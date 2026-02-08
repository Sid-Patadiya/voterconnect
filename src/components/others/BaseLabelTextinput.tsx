import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import React, {useState, useContext, memo} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';

interface BaseLabelTextinputProps extends TextInputProps {
  inputRef?: any;
  externelStyle?: StyleProp<ViewStyle>;
  label: string;
}

const BaseLabelTextinput: React.FC<BaseLabelTextinputProps> = props => {
  const {inputRef, externelStyle, label, multiline, style} = props;

  const [isFocused, setIsFocused] = useState<boolean>(false);
  const contextValue = useContext(ThemeContext);

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <View style={[styles.container, externelStyle]}>
      <View>
        <Text style={styles.labelStyle}>{label}</Text>
      </View>
      <View style={{width : '100%'}}>
        <TextInput
          {...props}
          ref={inputRef}
          placeholderTextColor={Colors[contextValue?.currentAppTheme!].GREY}
          blurOnSubmit={props.blurOnSubmit || true}
          multiline={true}
          selectionColor={Colors['light'].PRIMARY_LIGHT_COLOR}
          cursorColor={Colors['light'].PRIMARY_COLOR}
          style={[styles.containerTextStyle, style]}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>
    </View>
  );
};

export default memo(BaseLabelTextinput);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors[theme!].BACKGROUND,
      alignItems: 'flex-start',
      width : '100%'
    },
    containerTextStyle: {
      fontFamily: Fonts.Regular,
      fontSize: moderateScale(15),
      color: Colors[theme!].TEXT,
      textAlignVertical: 'top',
      minHeight : moderateScale(50),
      width : '100%'
    },
    iconContainer: {
      position: 'absolute',
      height: '100%',
      right: moderateScale(15),
      justifyContent: 'center',
    },
    labelStyle : {
        fontFamily : Fonts.SemiBold,
        fontSize: moderateScale(16),
        color: Colors['light'].DARK_GREY_COLOR,
        textTransform : 'uppercase',
        textAlign : 'left'
    }
  });
