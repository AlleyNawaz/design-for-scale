# Filesystem and Storage Internals

## Coverage

The filesystem module covers storage hierarchy, blocks, inodes, directory entries, file descriptors, permissions, journaling, copy-on-write filesystems, page cache, write buffering, flush, SSD behavior, and recovery. It compares ext4, XFS, APFS, NTFS, and ZFS without claiming identical internals.

`LES-041` remains the published filesystem lesson.

## Laboratory

The teaching filesystem can create `notes`, open and write it, unlink the name while a descriptor is open, and reclaim the inode after the last close. Mode `0644` displays as `rw-r--r--`. Flush clears the dirty teaching flag and states that real `fsync` rules are filesystem-specific.

Block maps and journal replay are explained in the module. The laboratory does not simulate a full on-disk layout.
