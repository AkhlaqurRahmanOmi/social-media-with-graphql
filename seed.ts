import { DataSource } from 'typeorm';
import { faker } from '@faker-js/faker';
import { User } from './src/entities/user.entity';
import { Profile } from './src/entities/profile.entity';
import { Post } from './src/entities/post.entity';
import { Tag } from './src/entities/tag.entity';
import 'dotenv/config';

// Configuration constants
const SEED_CONFIG = {
  TAGS_COUNT: 5,
  USERS_COUNT: 10,
  POSTS_PER_USER: 10,
  BATCH_SIZE: 50,
};

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Profile, Post, Tag],
  synchronize: false,
});

class DatabaseSeeder {
  private userRepository = dataSource.getRepository(User);
  private profileRepository = dataSource.getRepository(Profile);
  private postRepository = dataSource.getRepository(Post);
  private tagRepository = dataSource.getRepository(Tag);

  async seed(): Promise<void> {
    console.log('Starting database seeding...');
    const startTime = Date.now();

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Clear existing data (optional - uncomment if needed)
      // await this.clearExistingData(queryRunner);

      const tags = await this.seedTags();
      console.log(`✓ Created ${tags.length} tags`);

      const users = await this.seedUsersWithProfiles();
      console.log(`✓ Created ${users.length} users with profiles`);

      await this.seedPosts(users, tags);
      console.log(`✓ Created posts for all users`);

      await queryRunner.commitTransaction();

      const duration = (Date.now() - startTime) / 1000;
      console.log(
        `🎉 Database seeding completed successfully in ${duration}s!`,
      );
    } catch (error) {
      console.error(
        '❌ Error during seeding, rolling back transaction:',
        error,
      );
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private async seedTags(): Promise<Tag[]> {
    const tags = Array.from({ length: SEED_CONFIG.TAGS_COUNT }, () =>
      this.tagRepository.create({
        name: faker.word.noun(),
      }),
    );

    return await this.tagRepository.save(tags);
  }

  private async seedUsersWithProfiles(): Promise<User[]> {
    // First, create and save all profiles
    const profiles = Array.from({ length: SEED_CONFIG.USERS_COUNT }, () =>
      this.profileRepository.create({
        bio: faker.lorem.sentence(),
        avatar: faker.image.avatar(),
      }),
    );

    const savedProfiles = await this.profileRepository.save(profiles);
    console.log(`  ✓ Created ${savedProfiles.length} profiles`);

    // Then create users with the saved profiles
    const users = savedProfiles.map((profile) => {
      const user = this.userRepository.create({
        username: faker.internet.username(),
        email: faker.internet.email(),
      });
      user.profile = Promise.resolve(profile);
      return user;
    });

    const savedUsers = await this.userRepository.save(users);
    console.log(`  ✓ Created ${savedUsers.length} users`);

    return savedUsers;
  }

  private async seedPosts(users: User[], tags: Tag[]): Promise<void> {
    const posts: Post[] = [];

    for (const user of users) {
      for (let i = 0; i < SEED_CONFIG.POSTS_PER_USER; i++) {
        const selectedTags = faker.helpers.arrayElements(
          tags,
          faker.number.int({ min: 1, max: Math.min(3, tags.length) }),
        );

        const post = this.postRepository.create({
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraph(),
        });

        post.user = Promise.resolve(user);
        post.tags = Promise.resolve(selectedTags);

        posts.push(post);
      }
    }

    // Save posts in batches for better performance
    const batches = this.chunkArray(posts, SEED_CONFIG.BATCH_SIZE);
    let totalSaved = 0;

    for (const batch of batches) {
      await this.postRepository.save(batch);
      totalSaved += batch.length;
      console.log(`  ✓ Saved batch of posts (${totalSaved}/${posts.length})`);
    }
  }

  private async clearExistingData(queryRunner: any): Promise<void> {
    console.log('🧹 Clearing existing data...');

    // Delete in reverse order of dependencies
    await queryRunner.query('DELETE FROM post_tags_tag');
    await queryRunner.query('DELETE FROM post');
    await queryRunner.query('DELETE FROM "user"');
    await queryRunner.query('DELETE FROM profile');
    await queryRunner.query('DELETE FROM tag');

    console.log('  ✓ Existing data cleared');
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }
}

async function seed() {
  console.log({ DATABASE_URL: process.env.DATABASE_URL });

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  await dataSource.initialize();
  console.log('📊 Database connection established');

  try {
    const seeder = new DatabaseSeeder();
    await seeder.seed();
  } finally {
    await dataSource.destroy();
    console.log('🔌 Database connection closed');
  }
}

// Execute seeding
seed().catch((error) => {
  console.error('💥 Fatal error during database seeding:', error);
  process.exit(1);
});
