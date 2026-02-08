import {
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {useCallback, useContext, useEffect, useState} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import ScreenLabelTab from '@components/others/ScreenLabelTab';
import {ThemeContext} from '@context/ThemeContext';
import {useStore} from '@store/store';
import {useTranslation} from 'react-i18next';
import {TopTabScreenProps} from '@utils/navigation';
import {Logger} from '@services/index';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import {fetchJRDSDetails} from '@services/apis/auth';
import {EventRegister} from 'react-native-event-listeners';
import ProfileContainer from '@components/layout/ProfileContainer';
import TruthSocialIcon from '@assets/svg/TruthSocialIcon';

const ROUTE_NAME = 'ProfileScreen';

const ProfileScreen: React.FC<TopTabScreenProps<'ProfileScreen'>> = ({
  navigation,
}) => {
  const {t} = useTranslation();
  const contextValue = useContext(ThemeContext);
  const store = useStore();

  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  const styles = styling(contextValue?.currentAppTheme!);
  const storeJerrodDetails = store.storeJerrodDetails;

  const JRDSDetails = store.jerrodDetails;

  useEffect(() => {
    const listener = EventRegister.addEventListener(
      'FETCH_JERROD_DETAILS',
      () => {
        console.log('Initialized 123112 155445456 seconds');
        handleFetchJRDSDetails();
      },
    );

    return () => {
      EventRegister.removeEventListener(listener as string);
    };
  }, []);

  useEffect(() => {
    handleFetchJRDSDetails();
  }, []);

  const handleFetchJRDSDetails = async () => {
    try {
      setScreenStatus('screen-loading');

      const result = await fetchJRDSDetails();
      storeJerrodDetails(result.data);
      setScreenStatus('success');
    } catch (err) {
      setScreenStatus('error');
      Logger(ROUTE_NAME, JSON.stringify(err), true);
    }
  };

  const openSocialLink = useCallback(async (link: string) => {
    if (!link) return;
    try {
      await Linking.openURL(link);
    } catch (err) {
      console.log(err);
    }
  }, []);

  if (JRDSDetails === null || screenStatus === 'loading') {
    return <TabViewLazyLoader />;
  }

  return (
    <BaseLayout>
      <ScreenLabelTab label={t('common:about')} width={moderateScale(100)} />
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        scrollEnabled={true}
        overScrollMode={'never'}
        refreshControl={
          <RefreshControl
            colors={[Colors.dark.PRIMARY_COLOR]}
            refreshing={false}
            onRefresh={() => handleFetchJRDSDetails()}
          />
        }>
        <ProfileContainer JRDSDetails={JRDSDetails} />
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginVertical: moderateScale(12),
          }}>
          <Text numberOfLines={1} style={styles.profileName}>
            {JRDSDetails?.name || ''}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              // gap: moderateScale(18),
              paddingVertical: moderateScale(13),
            }}>
            <BaseTouchableButton
              onPress={() => openSocialLink('https://twitter.com/Sessler')}>
              <FontAwesomeIcon
                name="twitter"
                size={moderateScale(30)}
                color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              />
            </BaseTouchableButton>
            <BaseTouchableButton
              style={{marginLeft: moderateScale(18)}}
              onPress={() => openSocialLink('https://www.instagram.com/jerrodsessler/')}>
              <FontAwesomeIcon
                name="instagram"
                size={moderateScale(30)}
                color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              />
            </BaseTouchableButton>
            <BaseTouchableButton
              style={{marginLeft: moderateScale(18)}}
              onPress={() => openSocialLink('https://www.facebook.com/jerrod.sessler')}>
              <FontAwesomeIcon
                name="facebook"
                size={moderateScale(28)}
                color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              />
            </BaseTouchableButton>
            <BaseTouchableButton
              style={{marginLeft: moderateScale(10)}}
              onPress={() => openSocialLink('https://truthsocial.com/@jerrodsessler')}>
              <TruthSocialIcon
                width={moderateScale(45)}
                height={moderateScale(45)}
                fill={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              />
            </BaseTouchableButton>
          </View>
        </View>

        <View
          style={{
            padding: moderateScale(20),
            paddingTop: 0,
            gap: moderateScale(15),
          }}>
          <Text style={styles.profileDetails}>{JRDSDetails?.about || ''}</Text>
          {/* <Text style={styles.profileDetails}>{PROFILE_DETAILS}</Text>
          <Text style={styles.profileDetails}>{PROFILE_DETAILS}</Text>
          <Text style={styles.profileDetails}>{PROFILE_DETAILS}</Text> */}
        </View>

        {/* <View style={{paddingVertical : moderateScale(25)}}>
          <View style={{flexDirection : 'row',alignItems:'center',justifyContent:'center', gap : moderateScale(15)}}>
            <LinkText
              style={styles.linkTextStyle}
              label="Privacy Policy"
              link=""
            />
            <LinkText style={styles.linkTextStyle} label="Terms" link="" />
            <LinkText
              style={styles.linkTextStyle}
              label="Endorsement"
              link=""
            />
          </View>

          <View style={styles.lowerSmallContainer}>
            <Text style={styles.lowerSmallContainerText}>Paid for by Jerrod Sessler for Congress</Text>
          </View>

          <View style={{width : '75%',alignItems:'center',justifyContent:'center',alignSelf : 'center'}}>
            <Text style={{fontFamily : Fonts.Medium, fontSize : moderateScale(14), color : Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR, textAlign : 'center'}}>
              Jerrod Sessler for Congress © 2024. All Rights Reserved.
            </Text>
          </View>
        </View> */}
      </ScrollView>
    </BaseLayout>
  );
};

export default ProfileScreen;

const styling = (theme: 'light' | 'dark') =>
  StyleSheet.create({
    profileContainer: {
      height: moderateScale(245),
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
      borderColor: Colors[theme].TEXT_REVERSE,
      position: 'absolute',
      bottom: 0,
      alignSelf: 'center',
      backgroundColor: Colors[theme].BORDER,
    },
    profileName: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(22),
      color: Colors[theme].TEXT,
      textAlign: 'center',
      textTransform: 'capitalize',
    },
    profileDetails: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(14.5),
      color: Colors[theme].TEXT,
      textAlign: 'justify',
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
  });
