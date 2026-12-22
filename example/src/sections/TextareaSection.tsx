import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Field, Textarea } from 'rn-neo';

const LIMIT = 160;

export default function TextareaSection() {
  const [bio, setBio] = useState('');
  const [note, setNote] = useState('');

  const left = LIMIT - bio.length;

  return (
    <View style={styles.form}>
      <Field
        label="Bio"
        hint={`${left} characters left`}
        error={left < 0 ? `Remove ${-left} characters.` : undefined}
      >
        <Textarea
          placeholder="Tell people what you make"
          value={bio}
          onChangeText={setBio}
          backgroundColor="surface"
        />
      </Field>

      <Field label="Note for the courier" hint="Grows to six lines.">
        <Textarea
          rows={2}
          maxRows={6}
          placeholder="Leave it with the neighbor"
          value={note}
          onChangeText={setNote}
          backgroundColor="surface"
          fontSize="lg"
          padding="lg"
        />
      </Field>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20 },
});
