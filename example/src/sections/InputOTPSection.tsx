import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, InputOTP, Text } from 'rn-neo';

export default function InputOTPSection() {
  const [code, setCode] = useState('');
  const [failed, setFailed] = useState(false);
  const [verified, setVerified] = useState(false);
  const [pin, setPin] = useState('');
  const [invite, setInvite] = useState('');

  return (
    <View style={styles.form}>
      <Field
        label="Verification code"
        hint={verified ? 'That is the one.' : 'The right code is 123456.'}
        error={failed ? 'That code is not right.' : undefined}
      >
        <InputOTP
          value={code}
          onChange={(next) => {
            setCode(next);
            setFailed(false);
            setVerified(false);
          }}
          onComplete={(next) => {
            setFailed(next !== '123456');
            setVerified(next === '123456');
          }}
          error={failed}
        />
      </Field>

      {/* Letters and digits */}
      <Field label="Invite code">
        <InputOTP
          type="alphanumeric"
          length={5}
          size="lg"
          activeBackgroundColor="secondary"
          value={invite}
          onChange={setInvite}
        />
      </Field>

      <Field label="PIN">
        <InputOTP
          size="sm"
          length={4}
          shadow={false}
          value={pin}
          onChange={setPin}
        />
      </Field>

      <View style={styles.disabled}>
        <Text fontWeight="medium">Disabled</Text>
        <InputOTP
          disabled
          length={4}
          value="2048"
          onChange={() => {}}
          accessibilityLabel="Previous code"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 24 },
  disabled: { gap: 8 },
});
