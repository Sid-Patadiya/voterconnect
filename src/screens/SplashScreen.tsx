import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native'
import React, {useEffect} from 'react';
import {RootStackScreenProps} from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout'
import { AsyncStorageClear, AsyncStorageGetItem } from '@services/async';
import { TOKEN } from '@utils/constants';
import { axiosInstance } from '@utils/api';
import { useStore } from '@store/store';
import { fetchProfileApi } from '@services/apis';
import { Logger } from '@services/index';
import { UserDetailsType } from '@types';
import { Colors } from '@utils/theme';

const ROUTE_NAME = 'SplashScreen';

const SplashScreen : React.FC<RootStackScreenProps<'SplashScreen'>> = ({
  navigation,
}) => {

  const store = useStore();

  const storeDetails = store.storeDetails;
  const userDetails = store.userDetails;
  
  async function init() {

    const result: null | string = await AsyncStorageGetItem(TOKEN);

    console.log("result",result);

    if(result === null) {
      navigation.replace('MaterialBottomNavigator');
    }
    else {
      try {
        const profileResponse : UserDetailsType = (await fetchProfileApi()).data;
        storeDetails({
          ...profileResponse,
          token : result
        })
        navigation.replace('MaterialBottomNavigator');
      } catch(err) {
        if(err?.response.status === 401 || err?.response.status === 400){
          AsyncStorageClear();
          navigation.replace('MaterialBottomNavigator');
        }
        Logger(ROUTE_NAME, err, true);
      }

    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <BaseLayout>
      <View style={{flex : 1,alignItems:'center',justifyContent:'center'}}>
        <ActivityIndicator size={'large'} color={Colors.dark.PRIMARY_COLOR} />
      </View>
    </BaseLayout>
  )
}

export default SplashScreen;