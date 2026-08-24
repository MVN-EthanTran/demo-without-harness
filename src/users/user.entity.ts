import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  /** bcrypt password hash — never the plaintext password. */
  @Column({ name: 'password_hash' })
  passwordHash: string;
}
