import {
	Keyboard,
	Linking,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import React, {
	useCallback,
	useState,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, DEVICE_HEIGHT, DEVICE_WIDTH, Fonts, moderateScale } from '@utils/theme';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { ThemeContext } from '@context/ThemeContext';
import { ImageResponseType, JerrodDetailsType } from '@types';
import { useStore } from '@store/store';
import { TextInput } from 'react-native-gesture-handler';
import { RootStackScreenProps } from '@utils/navigation';
import { useTranslation } from 'react-i18next';
import {
	Logger,
	displayErrorMessage,
	generateImageURL,
	triggerToastMessage,
} from '@services/index';
import { updateProfileApi } from '@services/apis';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
// import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { EventRegister } from 'react-native-event-listeners';
import ImageCropPicker from 'react-native-image-crop-picker';
import BaseTextInput from '@components/others/BaseTextInput';
import MediaPermissionModal, { MediaPermissionModalRef } from '@components/others/MediaPermissionModal';
import { check, PERMISSIONS } from 'react-native-permissions';

const ProfileEditScreen: React.FC<
	RootStackScreenProps<'ProfileEditScreen'>
> = ({ navigation }) => {
	const contextValue = useContext(ThemeContext);
	const store = useStore();
	const { t } = useTranslation();

	const styles = styling(contextValue?.currentAppTheme!);
	const JRDSDetails = store?.jerrodDetails;
	const storeDetails = store.storeDetails!;
	const storeJerrodDetails = store.storeJerrodDetails!;

	const textAreaRef = useRef<TextInput>(null);
	const permissionRef = useRef<MediaPermissionModalRef>(null);

	const [details, setDetails] = useState<JerrodDetailsType>(JRDSDetails!);
	const [bgImage, setBGImage] = useState<null | ImageResponseType>(null);
	const [profileImage, setProfileImage] = useState<null | ImageResponseType>(null);
	const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');

	useEffect(() => {
		setDetails(prev => ({
			...prev,
			...JRDSDetails,
			name: JRDSDetails?.name || '',
			about: JRDSDetails?.about || '',
			profile: JRDSDetails?.profile || '',
			background: JRDSDetails?.background || '',
		}));
	}, [JRDSDetails]);

	useLayoutEffect(() => {
		navigation.setOptions({
			headerRight: () => {
				return (
					<BaseTouchableButton
						onPress={handleProfileEdit}
						style={styles.headerLabelContainerStyle}>
						<Text style={styles.headerLabelStyle}>{t('common:save')}</Text>
					</BaseTouchableButton>
				);
			},
		});
	}, [navigation, details, bgImage, profileImage, JRDSDetails]);

	const handleProfileEdit = useCallback(() => {

		Keyboard.dismiss();

		const FINAL_NAME = details.name.replace(/\s+/g, ' ').trim();
		const FINAL_ABOUT = details.about.replace(/\s+/g, ' ').trim();

		if (bgImage === null && details.background.length === 0) {
			triggerToastMessage({
				message: t('messages:upload_background_image'),
				type: 'warning',
			});
			return;
		}

		if (profileImage === null && details.profile.length === 0) {
			triggerToastMessage({
				message: t('messages:upload_profile_image'),
				type: 'warning',
			});
			return;
		}

		if (FINAL_NAME.length === 0) {
			triggerToastMessage({
				message: t('messages:enter_name'),
				type: 'warning',
			});
			return;
		}

		if (FINAL_ABOUT.length === 0) {
			triggerToastMessage({
				message: t('messages:enter_about'),
				type: 'warning',
			});
			return;
		}

		updateProfile();
	}, [details, profileImage, bgImage, JRDSDetails]);

	const updateProfile = async () => {
		try {
			setScreenStatus('screen-loading')
			const BODY = new FormData();

			if (bgImage !== null) {
				BODY.append('background', bgImage);
			}

			if (profileImage !== null) {
				BODY.append('profile', profileImage);
			}

			BODY.append('name', details.name);
			BODY.append('about', details.about);

			const result = (await updateProfileApi(BODY)).data;
			if (result && JRDSDetails) {
				storeDetails && storeDetails({
					...(JRDSDetails),
					...result
				})
				storeJerrodDetails && storeJerrodDetails({
					...(JRDSDetails),
					...result
				})

				EventRegister.emitEvent('FETCH_JERROD_DETAILS');
				triggerToastMessage({
					message: t('messages:profile_update_success'),
					type: 'success'
				})
				setScreenStatus('success')

				navigation.goBack();
			}

		} catch (error) {
			setScreenStatus('error')
			Logger('ProfileEditScreen', JSON.stringify(error), true);
			displayErrorMessage(error);
		}
	};

	const handleImageUpload = async (type: 'background' | 'profile') => {
		try {

			const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

			if(!permissionResult){
				permissionRef.current?.openModal();
				return;
			} else {
				permissionRef.current?.closeModal();
			}

			// const result = await handleImagePicker('gallery');
			const result = await ImageCropPicker.openPicker({
				multiple: false,
				cropping: false,
				mediaType: 'photo',
				compressImageQuality: 0.65,
				avoidEmptySpaceAroundImage: true,
			})

			if (!result) {
				throw 'Image upload cancelled!';
			}

			details[type] = `${result?.path}`;

			if (type === 'background') {
				setBGImage({
					name: `${result.path.split('/').pop()}`,
					type: `${result.mime}`,
					uri: `${result.path}`
				});
			} else {
				setProfileImage({
					name: `${result.path.split('/').pop()}`,
					type: `${result.mime}`,
					uri: `${result.path}`
				});
			}

			setDetails({ ...details });
		} catch (error) {
			console.error(error);
		}
	};

	const ProfileContainer = useCallback(() => {
		return (
			<View style={styles.profileContainer}>
				<>
					<View style={styles.profileInnerContainer}>
						<FastImage
							source={{
								uri: generateImageURL(details.background),
								priority: FastImage.priority.high
							}}
							style={{
								width: '100%',
								height: '100%',
							}}
							resizeMode={'cover'}
						/>

						<BaseTouchableButton
							activeOpacity={0.95}
							style={styles.imageCoverContainer}
							onPress={() => handleImageUpload('background')}>
							<Ionicons
								name="camera-reverse"
								size={moderateScale(60)}
								color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
								style={{ top: moderateScale(-18) }}
							/>
						</BaseTouchableButton>
					</View>
					<View style={styles.profileImageContainer}>
						<FastImage
							source={{
								uri: generateImageURL(details.profile),
								priority: FastImage.priority.high
							}}
							style={{
								width: '100%',
								height: '100%',
							}}
							resizeMode={'cover'}
						/>

						<BaseTouchableButton
							activeOpacity={0.95}
							style={styles.imageCoverContainer}
							onPress={() => handleImageUpload('profile')}>
							<Ionicons
								name="camera-reverse"
								size={moderateScale(50)}
								color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
								style={{ top: moderateScale(-5) }}
							/>
						</BaseTouchableButton>
					</View>
				</>
			</View>
		);
	}, [details, details, contextValue, JRDSDetails]);

	return (
		<BaseLayout>

			<ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

			<MediaPermissionModal
				ref={permissionRef}
				message={t('messages:profile_image_upload')}
			/>

			<View style={{ flex: 1 }}>
				<KeyboardAwareScrollView
					contentContainerStyle={{ flexGrow: 1 }}
					showsVerticalScrollIndicator={true}
					indicatorStyle={contextValue?.currentAppTheme === 'dark' ? 'white' : 'black'}
					overScrollMode={'never'}
					keyboardShouldPersistTaps={'never'}
					keyboardDismissMode={'interactive'}
					bounces={false}
					bouncesZoom={false}
					alwaysBounceVertical={false}
					pinchGestureEnabled={false}
					scrollEventThrottle={16}
					scrollToOverflowEnabled={false}
					bottomOffset={30}
				>
					<View style={{ flex: 1, gap: moderateScale(20) }}>
						<ProfileContainer />

						<View style={{ alignItems: 'center', justifyContent: 'center', margin: moderateScale(12), gap: moderateScale(20) }}>
							<BaseTextInput
								value={details.name}
								placeholder={t('placeholders:enter_name')}
								externelStyle={styles.textInputContainerStyle}
								onChangeText={e => setDetails(prev => ({ ...prev, name: e }))}
								onSubmitEditing={() => textAreaRef.current?.focus()}
								blurOnSubmit={false}
								returnKeyType={'next'}
								keyboardType={'default'}
								icon={() => {
									return (
										<Ionicons
											name="person-outline"
											size={moderateScale(22)}
											color={Colors[contextValue?.currentAppTheme!].TEXT}
										/>
									);
								}}
							/>

							<BaseTextInput
								inputRef={textAreaRef}
								value={details.about}
								placeholder={t('placeholders:enter_about')}
								externelStyle={{ padding: moderateScale(10), paddingLeft: 0, flexWrap: 'wrap' }}
								onChangeText={e => setDetails(prev => ({ ...prev, about: e }))}
								keyboardType={'default'}
								cursorColor={Colors.light.PRIMARY_COLOR}
								selectionColor={Colors.light.PRIMARY_LIGHT_COLOR}
								textAlign={'left'}
								textAlignVertical={'top'}
								returnKeyType={'next'}
								multiline={true}
								icon={() => {
									return (
										<Ionicons
											name="reorder-three-outline"
											size={moderateScale(22)}
											color={Colors[contextValue?.currentAppTheme!].TEXT}
										/>
									);
								}}
							/>
						</View>

						{/* <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: moderateScale(12), }}>
							<TextInput
								numberOfLines={1}
								value={details.name}
								style={styles.profileName}
								cursorColor={Colors.light.PRIMARY_COLOR}
								selectionColor={Colors.light.PRIMARY_LIGHT_COLOR}
								onChangeText={e => setDetails(prev => ({ ...prev, name: e }))}
							/>
						</View> */}

						{/* <View style={{ height: undefined, padding: moderateScale(20), paddingTop: 0 }}>
							<TextInput
								numberOfLines={undefined}
								value={details?.about!}
								style={styles.profileDetails}
								cursorColor={Colors.light.PRIMARY_COLOR}
								selectionColor={Colors.light.PRIMARY_LIGHT_COLOR}
								textAlign={'left'}
								textAlignVertical={'top'}
								returnKeyType={'next'}
								multiline={true}
								scrollEnabled={false}
								disallowInterruption={false}
								enablesReturnKeyAutomatically={true}
								onChangeText={e => setDetails(prev => ({ ...prev, about: e }))}
							/>
						</View> */}
					</View>
				</KeyboardAwareScrollView>
			</View>
		</BaseLayout>
	);
};

export default ProfileEditScreen;

const styling = (theme: 'light' | 'dark') =>
	StyleSheet.create({
		profileContainer: {
			height: moderateScale(245)
		},
		profileInnerContainer: {
			height: moderateScale(180),
			backgroundColor: Colors[theme].BORDER,
		},
		profileImageContainer: {
			width: moderateScale(138),
			height: moderateScale(138),
			borderRadius: moderateScale(70),
			overflow: 'hidden',
			borderWidth: moderateScale(1.5),
			borderColor: Colors[theme].WHITE,
			position: 'absolute',
			bottom: 0,
			alignSelf: 'center',
			backgroundColor: Colors[theme].BACKGROUND,
		},
		profileName: {
			fontFamily: Fonts.SemiBold,
			fontSize: moderateScale(22),
			color: Colors[theme].TEXT,
			textAlign: 'center',
			textTransform: 'capitalize',
			width: DEVICE_WIDTH * 0.88,
		},
		profileDetails: {
			fontFamily: Fonts.Medium,
			fontSize: moderateScale(14.5),
			color: Colors[theme].TEXT,
		},
		linkTextStyle: {
			fontFamily: Fonts.SemiBold,
			fontSize: moderateScale(14.5),
			color: Colors[theme].DARK_GREY_COLOR,
		},
		lowerSmallContainer: {
			height: moderateScale(32),
			backgroundColor: Colors[theme].BACKGROUND,
			alignSelf: 'center',
			alignItems: 'center',
			justifyContent: 'center',
			width: '80%',
			marginVertical: moderateScale(12),
			overflow: 'hidden',
			borderWidth: 0.8,
			borderColor: Colors[theme].PRIMARY_COLOR,
		},
		lowerSmallContainerText: {
			fontFamily: Fonts.Medium,
			fontSize: moderateScale(12.5),
			color: Colors[theme].PRIMARY_COLOR,
			textAlign: 'center',
		},
		imageCoverContainer: {
			width: '100%',
			height: '100%',
			alignItems: 'center',
			justifyContent: 'center',
			position: 'absolute',
			backgroundColor: 'rgba(255,255,255,0.48)',
		},
		headerLabelStyle: {
			fontFamily: Fonts.SemiBold,
			fontSize: moderateScale(16.5),
			color: Colors[theme].PRIMARY_COLOR,
			textTransform: 'capitalize'
		},
		headerLabelContainerStyle: {
			position: 'absolute',
			right: moderateScale(12),
			paddingHorizontal: moderateScale(10),
			paddingVertical: moderateScale(3),
		},
		textInputContainerStyle: {
			width: '100%',
			alignSelf: 'center',
		},
	});
