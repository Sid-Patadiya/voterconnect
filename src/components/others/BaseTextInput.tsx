import { StyleSheet, TextInputProps, View, StyleProp, ViewStyle, TouchableOpacity } from 'react-native'
import React, { memo, useState, useContext } from 'react';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import Feather from 'react-native-vector-icons/Feather';
import { TextInput } from 'react-native-gesture-handler';

interface BaseTextInputProps extends TextInputProps {
	inputRef?: any;
	externelStyle?: StyleProp<ViewStyle>
	icon?: SVGElement | React.ReactNode | undefined;
}

const BaseTextinput: React.FC<BaseTextInputProps> = (props: BaseTextInputProps) => {

	const { secureTextEntry, inputRef, externelStyle, icon, multiline, ...rest } = props;

	const [isFocused, setIsFocused] = useState<boolean>(false);
	const [hide, setHide] = useState<boolean>(secureTextEntry!);

	const Icon: SVGElement | React.ReactNode = icon;

	const contextValue = useContext(ThemeContext);

	const styles = styling(contextValue?.currentAppTheme!)

	return (
		<View style={[styles.container, { height: multiline ? moderateScale(380) : moderateScale(50), alignItems : multiline ? 'flex-start' : 'stretch' ,borderWidth: isFocused ? moderateScale(1.3) : moderateScale(0.8), borderColor: isFocused ? Colors['dark'].SECONDARY_COLOR : Colors['light'].GREY }, externelStyle]}>
			{Icon && (
				<View style={styles.iconContainer}>
					<Icon />
				</View>
			)
			}
			<View style={{ flexGrow : 1, flex : 1 }}>
				<TextInput
					{...rest}
					ref={inputRef}
					placeholderTextColor={Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR}
					secureTextEntry={hide}
					cursorColor={Colors.light.PRIMARY_COLOR}
					multiline={multiline}
					style={[styles.containerTextStyle, { textAlignVertical: multiline ? 'top' : 'auto' }]}
					onFocus={() => setIsFocused(true)}
					onBlur={() => setIsFocused(false)}
				/>

				{
					(secureTextEntry) ? (
						<TouchableOpacity
							style={[styles.iconContainer, { position: 'absolute', height: '100%', right: moderateScale(15) }]}
							activeOpacity={0.7}
							accessibilityRole={'button'}
							role={'button'}
							onPress={() => setHide(!hide)}
						>
							<Feather name={hide ? 'eye' : 'eye-off'} size={moderateScale(22)} color={Colors[contextValue?.currentAppTheme!].TEXT} />
						</TouchableOpacity>
					) : null
				}
			</View>
		</View>
	)
}

export default memo(BaseTextinput);

const styling = (theme: 'dark' | 'light') => StyleSheet.create({
	container: {
		backgroundColor: Colors[theme!].BACKGROUND,
		flexDirection: 'row',
		borderRadius: moderateScale(5),
		elevation: 5,
		shadowColor: Colors[theme!].TEXT,
		overflow: 'hidden'
	},
	containerTextStyle: {
		fontFamily: Fonts.Regular,
		fontSize: moderateScale(15),
		color: Colors[theme!].TEXT,
		flexGrow : 1
	},
	iconContainer: {
		alignItems: 'center',
		justifyContent: 'center',
		flex: 0.13,
	}
})