import { StyleSheet, Text, View } from 'react-native'
import React, { useContext } from 'react'
import BaseLayout from '@components/containers/BaseLayout'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { ThemeContext } from '@context/ThemeContext'
import { moderateScale } from '@utils/theme'

const AboutEditScreen = () => {

    const contextValue = useContext(ThemeContext);

    return (
        <BaseLayout>

            <View style={{ flex: 1 }}>
                <KeyboardAwareScrollView
                    contentContainerStyle={{ flexGrow: 1, padding: moderateScale(20) }}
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

                </KeyboardAwareScrollView>
            </View>
        </BaseLayout>
    )

}

export default AboutEditScreen

const styles = StyleSheet.create({})