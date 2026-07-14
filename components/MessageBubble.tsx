import { StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import Colors from '@/constants/Colors';
import type { CityMessage } from '@/lib/types';

type Props = {
  message: CityMessage;
  isOwn: boolean;
};

export function MessageBubble({ message, isOwn }: Props) {
  const time = format(new Date(message.created_at), 'HH:mm', { locale: fr });

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {!isOwn && (
          <Text style={styles.username}>{message.profile?.username ?? 'Voyageur'}</Text>
        )}
        <Text style={[styles.content, isOwn && styles.contentOwn]}>{message.content}</Text>
        <Text style={[styles.time, isOwn && styles.timeOwn]}>{time}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 12,
  },
  rowOwn: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleOwn: {
    backgroundColor: Colors.light.tint,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.light.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  username: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.light.tint,
    marginBottom: 4,
  },
  content: {
    fontSize: 15,
    color: Colors.light.text,
    lineHeight: 20,
  },
  contentOwn: {
    color: '#FFFFFF',
  },
  time: {
    fontSize: 11,
    color: Colors.light.textSecondary,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeOwn: {
    color: 'rgba(255,255,255,0.7)',
  },
});
