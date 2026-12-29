import {invariant} from './utils.ts';

const commitHashFromBuild = process.env.DOCUMENTS_COMMIT_HASH;
invariant(commitHashFromBuild, 'DOCUMENTS_COMMIT_HASH was not set during the build');

/**
 * Hash of the last commit that changed the documents shipped with this version of the package.
 * Unlike a tag, a commit can't be moved, so it's useful for links that must never change
 */
export const documentsCommitHash = commitHashFromBuild;
