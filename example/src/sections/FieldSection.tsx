import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, Input, Pressable, Text } from 'rn-neo';

export default function FieldSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [street, setStreet] = useState('');
  const [unit, setUnit] = useState('');

  const submitted = attempt > 0;

  return (
    <View style={styles.form}>
      <Field
        label="Full name"
        required
        error={submitted && !name ? 'Enter your name.' : undefined}
        errorKey={attempt}
      >
        <Input
          placeholder="Ada Lovelace"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          backgroundColor="surface"
        />
      </Field>

      <Field
        label="Email"
        required
        hint="We send the receipt here."
        error={
          submitted && !email.includes('@')
            ? 'Enter an email address, such as ada@example.com.'
            : undefined
        }
        errorKey={attempt}
      >
        <Input
          placeholder="ada@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          backgroundColor="surface"
        />
      </Field>

      {/* Several controls under one label */}
      <Field label="Address" hint="The second line is optional.">
        <Input
          accessibilityLabel="Address line 1"
          placeholder="Street and number"
          value={street}
          onChangeText={setStreet}
          backgroundColor="surface"
        />
        <Input
          accessibilityLabel="Address line 2"
          placeholder="Apartment or floor"
          value={unit}
          onChangeText={setUnit}
          backgroundColor="surface"
        />
      </Field>

      <Pressable onPress={() => setAttempt((current) => current + 1)}>
        <Text color="onPrimary" fontWeight="bold" align="center">
          Save
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20 },
});
