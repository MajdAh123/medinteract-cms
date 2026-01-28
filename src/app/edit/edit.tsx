import VideoDataEditor from '@/app/components/VideoDataEditor'
import { Box } from '@mui/material'
import React from 'react'

export const EditComp = () => {
  return (
    <Box marginTop={10} mx={"auto"}  justifyItems={"center"}>
        <VideoDataEditor />
    </Box>
  )
}
