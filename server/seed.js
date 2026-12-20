
require('dotenv').config();

const mongoose = require('mongoose');
const Poet = require('./models/Poet');
const Poem = require('./models/Poem');

const poets = [
  {
    name: 'William Wordsworth',
    biography: 'William Wordsworth was an English Romantic poet known for his celebration of nature, memory, and ordinary life.',
    birthYear: 1770,
    deathYear: 1850,
    nationality: 'English'
  },
  {
    name: 'John Keats',
    biography: 'John Keats was an English Romantic poet celebrated for his vivid imagery, exploration of beauty, and famous odes.',
    birthYear: 1795,
    deathYear: 1821,
    nationality: 'English'
  },
  {
    name: 'Edgar Allan Poe',
    biography: 'Edgar Allan Poe was an American writer and poet known for his dark romanticism, mystery, and musical poetry.',
    birthYear: 1809,
    deathYear: 1849,
    nationality: 'American'
  },
  {
    name: 'Emily Dickinson',
    biography: 'Emily Dickinson was an American poet known for her distinctive style, compressed language, and reflections on nature, death, and immortality.',
    birthYear: 1830,
    deathYear: 1886,
    nationality: 'American'
  },
  {
    name: 'Robert Frost',
    biography: 'Robert Frost was an American poet whose works often explore rural life, nature, human choices, and the complexities of everyday experience.',
    birthYear: 1874,
    deathYear: 1963,
    nationality: 'American'
  }
];

const poems = [
  {
    title: 'I Wandered Lonely as a Cloud',
    poet: 'William Wordsworth',
    century: '19th Century',
    publishedYear: 1807,
    content: `I wandered lonely as a cloud
That floats on high o'er vales and hills,
When all at once I saw a crowd,
A host, of golden daffodils;
Beside the lake, beneath the trees,
Fluttering and dancing in the breeze.

Continuous as the stars that shine
And twinkle on the milky way,
They stretched in never-ending line
Along the margin of a bay:
Ten thousand saw I at a glance,
Tossing their heads in sprightly dance.

The waves beside them danced; but they
Out-did the sparkling waves in glee:
A poet could not but be gay,
In such a jocund company:
I gazed—and gazed—but little thought
What wealth the show to me had brought:

For oft, when on my couch I lie
In vacant or in pensive mood,
They flash upon that inward eye
Which is the bliss of solitude;
And then my heart with pleasure fills,
And dances with the daffodils.`
  },
  {
    title: 'The World Is Too Much with Us',
    poet: 'William Wordsworth',
    century: '19th Century',
    publishedYear: 1807,
    content: `The world is too much with us; late and soon,
Getting and spending, we lay waste our powers;
Little we see in Nature that is ours;
We have given our hearts away, a sordid boon!
This Sea that bares her bosom to the moon;
The winds that will be howling at all hours,
And are up-gathered now like sleeping flowers;
For this, for everything, we are out of tune;
It moves us not. Great God! I'd rather be
A Pagan suckled in a creed outworn;
So might I, standing on this pleasant lea,
Have glimpses that would make me less forlorn;
Have sight of Proteus rising from the sea;
Or hear old Triton blow his wreathèd horn.`
  },
  {
    title: 'Bright Star',
    poet: 'John Keats',
    century: '19th Century',
    publishedYear: 1838,
    content: `Bright star, would I were stedfast as thou art—
Not in lone splendour hung aloft the night
And watching, with eternal lids apart,
Like nature's patient, sleepless Eremite,
The moving waters at their priestlike task
Of pure ablution round earth's human shores,
Or gazing on the new soft-fallen mask
Of snow upon the mountains and the moors—
No—yet still stedfast, still unchangeable,
Pillow'd upon my fair love's ripening breast,
To feel for ever its soft fall and swell,
Awake for ever in a sweet unrest,
Still, still to hear her tender-taken breath,
And so live ever—or else swoon to death.`
  },
  {
    title: 'To Autumn',
    poet: 'John Keats',
    century: '19th Century',
    publishedYear: 1820,
    content: `Season of mists and mellow fruitfulness,
Close bosom-friend of the maturing sun;
Conspiring with him how to load and bless
With fruit the vines that round the thatch-eves run;
To bend with apples the moss'd cottage-trees,
And fill all fruit with ripeness to the core;
To swell the gourd, and plump the hazel shells
With a sweet kernel; to set budding more,
And still more, later flowers for the bees,
Until they think warm days will never cease,
For Summer has o'er-brimm'd their clammy cells.

Who hath not seen thee oft amid thy store?
Sometimes whoever seeks abroad may find
Thee sitting careless on a granary floor,
Thy hair soft-lifted by the winnowing wind;
Or on a half-reap'd furrow sound asleep,
Drows'd with the fume of poppies, while thy hook
Spares the next swath and all its twined flowers:
And sometimes like a gleaner thou dost keep
Steady thy laden head across a brook;
Or by a cyder-press, with patient look,
Thou watchest the last oozings hours by hours.

Where are the songs of Spring? Ay, where are they?
Think not of them, thou hast thy music too,—
While barred clouds bloom the soft-dying day,
And touch the stubble-plains with rosy hue;
Then in a wailful choir the small gnats mourn
Among the river sallows, borne aloft
Or sinking as the light wind lives or dies;
And full-grown lambs loud bleat from hilly bourn;
Hedge-crickets sing; and now with treble soft
The red-breast whistles from a garden-croft;
And gathering swallows twitter in the skies.`
  },
  {
    title: 'A Dream Within a Dream',
    poet: 'Edgar Allan Poe',
    century: '19th Century',
    publishedYear: 1849,
    content: `Take this kiss upon the brow!
And, in parting from you now,
Thus much let me avow—
You are not wrong, who deem
That my days have been a dream;
Yet if hope has flown away
In a night, or in a day,
In a vision, or in none,
Is it therefore the less gone?
All that we see or seem
Is but a dream within a dream.

I stand amid the roar
Of a surf-tormented shore,
And I hold within my hand
Grains of the golden sand—
How few! yet how they creep
Through my fingers to the deep,
While I weep—while I weep!
O God! Can I not grasp
Them with a tighter clasp?
O God! can I not save
One from the pitiless wave?
Is all that we see or seem
But a dream within a dream?`
  },
  {
    title: 'Annabel Lee',
    poet: 'Edgar Allan Poe',
    century: '19th Century',
    publishedYear: 1849,
    content: `It was many and many a year ago,
In a kingdom by the sea,
That a maiden there lived whom you may know
By the name of Annabel Lee;
And this maiden she lived with no other thought
Than to love and be loved by me.

I was a child and she was a child,
In this kingdom by the sea,
But we loved with a love that was more than love—
I and my Annabel Lee—
With a love that the wingèd seraphs of Heaven
Coveted her and me.

And this was the reason that, long ago,
In this kingdom by the sea,
A wind blew out of a cloud, chilling
My beautiful Annabel Lee;
So that her highborn kinsman came
And bore her away from me,
To shut her up in a sepulchre
In this kingdom by the sea.

The angels, not half so happy in Heaven,
Went envying her and me—
Yes! that was the reason (as all men know,
In this kingdom by the sea)
That the wind came out of the cloud by night,
Chilling and killing my Annabel Lee.

But our love it was stronger by far than the love
Of those who were older than we—
Of many far wiser than we—
And neither the angels in Heaven above
Nor the demons down under the sea
Can ever dissever my soul from the soul
Of the beautiful Annabel Lee.

For the moon never beams without bringing me dreams
Of the beautiful Annabel Lee;
And the stars never rise but I feel the bright eyes
Of the beautiful Annabel Lee;
And so, all the night-tide, I lie down by the side
Of my darling—my darling—my life and my bride,
In her sepulchre there by the sea—
In her tomb by the sounding sea.`
  },
  {
    title: 'Hope is the Thing with Feathers',
    poet: 'Emily Dickinson',
    century: '19th Century',
    publishedYear: 1891,
    content: `“Hope” is the thing with feathers—
That perches in the soul—
And sings the tune without the words—
And never stops—at all—

And sweetest—in the Gale—is heard—
And sore must be the storm—
That could abash the little Bird
That kept so many warm—

I've heard it in the chillest land—
And on the strangest Sea—
Yet, never, in Extremity,
It asked a crumb—of Me.`
  },
  {
    title: 'Because I Could Not Stop for Death',
    poet: 'Emily Dickinson',
    century: '19th Century',
    publishedYear: 1890,
    content: `Because I could not stop for Death—
He kindly stopped for me—
The Carriage held but just Ourselves—
And Immortality.

We slowly drove—He knew no haste
And I had put away
My labor and my leisure too,
For His Civility—

We passed the School, where Children strove
At Recess—in the Ring—
We passed the Fields of Gazing Grain—
We passed the Setting Sun—

Or rather—He passed Us—
The Dews drew quivering and Chill—
For only Gossamer, my Gown—
My Tippet—only Tulle—

We paused before a House that seemed
A Swelling of the Ground—
The Roof was scarcely visible—
The Cornice—in the Ground—

Since then—'tis Centuries—and yet
Feels shorter than the Day
I first surmised the Horses' Heads
Were toward Eternity—`
  },
  {
    title: 'The Road Not Taken',
    poet: 'Robert Frost',
    century: '20th Century',
    publishedYear: 1916,
    content: `Two roads diverged in a yellow wood,
And sorry I could not travel both
And be one traveler, long I stood
And looked down one as far as I could
To where it bent in the undergrowth;

Then took the other, as just as fair,
And having perhaps the better claim,
Because it was grassy and wanted wear;
Though as for that the passing there
Had worn them really about the same,

And both that morning equally lay
In leaves no step had trodden black.
Oh, I kept the first for another day!
Yet knowing how way leads on to way,
I doubted if I should ever come back.

I shall be telling this with a sigh
Somewhere ages and ages hence:
Two roads diverged in a wood, and I—
I took the one less traveled by,
And that has made all the difference.`
  },
  {
    title: 'Stopping by Woods on a Snowy Evening',
    poet: 'Robert Frost',
    century: '20th Century',
    publishedYear: 1923,
    content: `Whose woods these are I think I know.
His house is in the village though;
He will not see me stopping here
To watch his woods fill up with snow.

My little horse must think it queer
To stop without a farmhouse near
Between the woods and frozen lake
The darkest evening of the year.

He gives his harness bells a shake
To ask if there is some mistake.
The only other sound's the sweep
Of easy wind and downy flake.

The woods are lovely, dark and deep,
But I have promises to keep,
And miles to go before I sleep,
And miles to go before I sleep.`
  }
];

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from your .env file.');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected to MongoDB.');

    const poetIds = {};

    // Insert poets without overwriting existing records
    for (const poetData of poets) {
      const poet = await Poet.findOneAndUpdate(
        { name: poetData.name },
        { $setOnInsert: poetData },
        { upsert: true, new: true }
      );

      poetIds[poetData.name] = poet._id;
    }

    console.log(`Processed ${poets.length} poets.`);

    let addedPoems = 0;
    let existingPoems = 0;

    // Insert poems without overwriting existing records
    for (const poemData of poems) {
      const authorId = poetIds[poemData.poet];

      const result = await Poem.updateOne(
        {
          title: poemData.title,
          author: authorId
        },
        {
          $setOnInsert: {
            title: poemData.title,
            author: authorId,
            content: poemData.content,
            century: poemData.century,
            publishedYear: poemData.publishedYear
          }
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        addedPoems++;
      } else {
        existingPoems++;
      }
    }

    console.log(`New poems added: ${addedPoems}`);
    console.log(`Existing poems skipped: ${existingPoems}`);
    console.log('Database seeding completed successfully.');

  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}

seedDatabase();

