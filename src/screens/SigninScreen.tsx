import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useRef, useState, useContext, useCallback, memo } from "react";
import { RootStackParamList, RootStackScreenProps } from "@utils/navigation";
import BaseLayout from "@components/containers/BaseLayout";
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from "@utils/theme";
import { useTranslation } from "react-i18next";
import BaseTouchableButton from "@components/buttons/BaseTouchableButton";
import BaseButton from "@components/buttons/BaseButton";
import BaseTextInput from "@components/others/BaseTextInput";
import CurveImage from "@assets/svg/CurveImage";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ThemeContext } from "@context/ThemeContext";
import { loginApi } from "@services/apis";
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
} from "@services/index";
import ScreenModalLoader from "@components/loaders/ScreenModalLoader";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useStore } from "@store/store";
import { JerrodDetailsType, UserDetailsType } from "@types";
import { AsyncStorageSetItem } from "@services/async";
import { TOKEN } from "@utils/constants";
import { axiosInstance } from "@utils/api";
import PhoneNumberInput from "@components/others/PhoneNumberInput";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ROUTE_NAME = "SigninScreen";

const ScreenUpperContainer = memo(
  ({
    navigation,
  }: {
    navigation: NativeStackNavigationProp<RootStackParamList, "SigninScreen">;
  }) => {
    const contextValue = useContext(ThemeContext);
    const { t } = useTranslation();
    const styles = styling(contextValue?.currentAppTheme!);

    return (
      <View style={styles.upperContainer}>
        <Text style={styles.titleHeaderStyle}>{t("common:sign_in")}</Text>
        <Text style={styles.subtitleHeaderStyle}>
          {t("common:as_supporter")}
        </Text>

        <BaseTouchableButton
          style={{
            position: "absolute",
            top: moderateScale(20),
            left: moderateScale(20),
          }}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelStyle}>{t("common:cancel")}</Text>
        </BaseTouchableButton>
        <View style={styles.svgContainer}>
          <CurveImage
            // bgColor={Colors[contextValue?.currentAppTheme!].BACKGROUND}
          />
        </View>
      </View>
    );
  }
);

const SigninScreen: React.FC<RootStackScreenProps<"SigninScreen">> = ({
  navigation,
}) => {
  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);

  const passwordRef = useRef<TextInput>();
  const [screenStatus, setScreenStatus] = useState<
    "screen-loading" | "loading" | "error" | "success" | "nothing"
  >("nothing");
  const [details, setDetails] = useState({
    phoneNumber: "",
    password: "",
  });

  const storeUserDetails = store.storeDetails;

  const handleLogin = useCallback(async () => {
    try {
      const FINAL_NUMBER = details.phoneNumber.replace(/\s+/g, "").trim();
      if (FINAL_NUMBER.length == 0) {
        triggerToastMessage({
          message: t("messages:enter_phone_number"),
          type: "warning",
        });
        return;
      }

      if (details.password.replace(/\s+/g, "").trim().length == 0) {
        triggerToastMessage({
          message: t("messages:enter_password"),
          type: "warning",
        });
        return;
      }

      const body = {
        mobile: details.phoneNumber,
        password: details.password,
      };

      setScreenStatus("screen-loading");
      const response = await loginApi(body);

      handleLoginSuccess(response.data);
    } catch (err) {
      setScreenStatus("error");
      Logger(ROUTE_NAME, err, true);
      displayErrorMessage(err);
    }
  }, [details]);

  const handleLoginSuccess = async (data: UserDetailsType) => {
    storeUserDetails(data);
    await AsyncStorageSetItem(TOKEN, data.token);
    navigation.pop(2);
    triggerToastMessage({
      message: t("messages:login_success"),
      type: "success",
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScreenModalLoader isVisiable={screenStatus === "screen-loading"} />
      <View
        style={{
          height: insets.top,
          width: "100%",
          backgroundColor: Colors.dark.RED,
        }}
      />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: Colors[contextValue?.currentAppTheme!].BACKGROUND,
        }}
        keyboardDismissMode={"interactive"}
        keyboardShouldPersistTaps={"never"}
        overScrollMode="never"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <ScreenUpperContainer navigation={navigation} />
        <View
          style={{
            height: DEVICE_HEIGHT * 0.45,
            backgroundColor: Colors[contextValue?.currentAppTheme!].BACKGROUND,
            justifyContent: "center",
            alignItems: "center",
            gap: moderateScale(40),
          }}
        >
          <View style={{ gap: moderateScale(22) }}>
            <PhoneNumberInput
              value={details.phoneNumber}
              placeholder={t("placeholders:enter_phone_number")}
              externelStyle={styles.textInputContainerStyle}
              onChangeText={(masked, unmasked, obfuscated) => {
                setDetails((prev) => ({ ...prev, phoneNumber: unmasked }));
              }}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <BaseTextInput
              inputRef={passwordRef}
              secureTextEntry={true}
              value={details.password}
              placeholder={t("placeholders:enter_password")}
              externelStyle={styles.textInputContainerStyle}
              onChangeText={(e) =>
                setDetails((prev) => ({ ...prev, password: e }))
              }
              icon={() => {
                return (
                  <Ionicons
                    name="lock-closed-outline"
                    size={moderateScale(22)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT}
                  />
                );
              }}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                left: moderateScale(5),
                gap: moderateScale(5),
              }}
            >
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: moderateScale(14),
                  color: Colors[contextValue?.currentAppTheme!].TEXT,
                }}
              >
                {t("common:dont_have_account")}
              </Text>
              <BaseTouchableButton
                onPress={() => navigation.navigate("SignUpScreen")}
              >
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: moderateScale(14),
                    color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                  }}
                >
                  {t("common:sign_up")}
                </Text>
              </BaseTouchableButton>
            </View>
          </View>

          <BaseButton
            label={t("common:sign_in")}
            style={{
              ...styles.textInputContainerStyle,
              backgroundColor: Colors.light.RED,
            }}
            externalLabelStyle={{ color: Colors.dark.WHITE }}
            onPress={handleLogin}
          />

          <BaseTouchableButton
            onPress={() => navigation.navigate("ForgotPasswordScreen")}
          >
            <Text
              style={{
                fontFamily: Fonts.Regular,
                fontSize: moderateScale(14),
                color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
              }}
            >
              {t("common:forgot_password")} ?
            </Text>
          </BaseTouchableButton>
        </View>
      </ScrollView>
    </View>
  );
};

export default SigninScreen;

const styling = (theme: "dark" | "light") =>
  StyleSheet.create({
    titleHeaderStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(23),
      color: Colors[theme].BORDER,
    },
    subtitleHeaderStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(32),
      color: Colors[theme].WHITE,
    },
    cancelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14),
      color: Colors[theme].WHITE,
    },
    svgContainer: {
      position: "absolute",
      width: "100%",
      height: moderateScale(200),
      bottom: moderateScale(-100),
    },
    upperContainer: {
      height: moderateScale(250),
      backgroundColor: Colors.dark.RED,
      alignItems: "center",
      justifyContent: "center",
      gap: moderateScale(10),
    },
    textInputContainerStyle: {
      width: "85%",
      alignSelf: "center",
    },
  });

// 2.5
// 2.5
// 2.5
// 2.5
// 52.5
