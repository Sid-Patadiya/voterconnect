import auth, {FirebaseAuthTypes} from '@react-native-firebase/auth';
import {formatWithMask, Masks} from 'react-native-mask-input';

async function signInWithPhoneNumber(
  phoneNumber: string,
): Promise<FirebaseAuthTypes.ConfirmationResult | null> {
  try {
    const {masked} = formatWithMask({
      text: phoneNumber,
      mask: Masks.USA_PHONE,
      obfuscationCharacter: '#',
    });

    const confirmation = await auth().signInWithPhoneNumber(
      `+1${masked}`,
    );

    return confirmation;
  } catch (error) {
    console.error('ERROR:', error);
    return null;
  }
}

async function confirmCode(
  code: string,
  confirmResult: FirebaseAuthTypes.ConfirmationResult,
): Promise<FirebaseAuthTypes.UserCredential | null> {
  try {
    const result = await confirmResult.confirm(code);

    return result;
  } catch (error) {
    console.log('Invalid code.');
    return null;
  }
}

export {confirmCode, signInWithPhoneNumber};
