import React, { useEffect } from "react";
import RootNavigator from "./src/navigation/RootNavigator";
import ThemeContextProvider from "@context/ThemeContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AsyncStorageGetItem } from "@services/async";
import { APP_LANGUAGE } from "@utils/constants";
import { useTranslation } from "react-i18next";
import FlashMessage from "react-native-flash-message";
import BootSplash from "react-native-bootsplash";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { KeyboardProvider } from "react-native-keyboard-controller";
import AppStatusBar from "@components/others/AppStatusBar";
import { MenuProvider } from "react-native-popup-menu";

const container = { flex: 1 };

const App = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    BootSplash.hide();
    checkAppLanguage();
  }, []);

  const checkAppLanguage = async () => {
    const result = await AsyncStorageGetItem(APP_LANGUAGE);

    if (result !== null) {
      i18n.changeLanguage(result);
    }
  };

  return (
    <ThemeContextProvider>
      <AppStatusBar />
      <GestureHandlerRootView>
        <SafeAreaProvider style={container}>
          <KeyboardProvider statusBarTranslucent>
            <MenuProvider>
              <GestureHandlerRootView style={container}>
                <RootNavigator />
                <FlashMessage />
              </GestureHandlerRootView>
            </MenuProvider>
          </KeyboardProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ThemeContextProvider>
  );
};

export default App;

// Jerrod Sessler is the only candidate in Washington endorsed by President Trump this election cycle because of his steadfast commitment to conservative principles.

// A decorated US NAVY veteran, former NASCAR driver, successful entrepreneur, and an America First Patriot, Jerrod has never met a problem he wasn’t willing to tackle.

// In the Navy, Jerrod was awarded for his bravery during a giant onboard ship fire. As a racecar driver he built his first racer from a junk car because he lacked the funds to buy a new one, racing in local circuits and eventually making his way to the NASCAR Northwest Series.

// As an entrepreneur, Jerrod has built companies from scratch as well as buying some and turning them around.

// Now, Jerrod is ready to take on the DC swamp and bring sanity back to Washington and America.

// Read what some of our nation’s greatest leaders and conservative groups have to say about Jerrod:

// “**Jerrod Sessler is MAGA all the way, and has my Complete and Total Endorsement - He will never let you down!!!” -President Donald J. Trump

// “He can and will win this race!” Congressman Bob Good, Virginia Congressman & Chairman of the House Freedom Caucus

// “Jerrod’s overall experience as a military veteran, a NASCAR driver, a cancer survivor, and a successful businessman make him a perfect fit to replace Dan Newhouse who voted for the impeachment of President Donald J. Trump.”- General Michael Flynn

// “I want you to send him to Congress to make America Great Again!” Trump-endorsed Arizona State Senator Wendy Rogers

// “Jerrod is a staunch defender of the American dream and constitutional rights and is committed to protecting Central Washington's families, farmers, and small businesses from overreaching government mandates.” - House Freedom Caucus

// “We believe Jerrod is the candidate who will do what is right for his constituents and for his country, and be accountable to the people of Washington’s 4th congressional district.” - Conservative Ladies of Washington

// Jerrod’s Commitment

// Jerrod promises to put America as defined by our Constitution and the great State of Washington first!
// He will tirelessly work for you:
// -Boldly Protecting the Constitution (1A & 2A especially)
// -Fix the Economy So We Can Afford Life Again
// -Expose Corruption
// -Ensure America is Energy Independent
// -Return to Limited Government
// -Secure the Border
// -Deport the Invaders
// -Protect Our Dams As Critical Infrastructure
// -Pursue Wrong-Doers using Every Legal Means
// -Remove all Infringements on 2nd Amendment
// -Defend our Farmers & Ranchers
// -Bring Integrity Back To The Voting System
// -Cut Wasteful Spending
// -Protect our Kids from the Filth & Indoctrination
// -Support School Choice
// -Make Small Businesses Fun Again
// -Reduce Regulations on Water & Water Usage
// -Beat Back EV Mandates
// -Finish the Columbia Irrigation Basin Project
// -Repeal the 16th & 17th Amendments
// -Protect Medical Freedom
// -Hold Weak Politicians Accountable

// AMERICA NEEDS A WINNER WHO WILL FIGHT FOR US!
// VOTE JERROD FOR CONGRESS!!!
